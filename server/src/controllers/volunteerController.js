import bcrypt from 'bcryptjs';
import prisma from '../utils/prisma.js';
import { logAuditAction } from '../middleware/auditLogger.js';

// Calculate days between two dates
function getDaysDifference(date1, date2 = new Date()) {
  const d1 = new Date(date1);
  const d2 = new Date(date2);
  const diffTime = Math.abs(d2 - d1);
  return Math.floor(diffTime / (1000 * 60 * 60 * 24));
}

// 1-Year Retention constant (365 days)
const MIN_RETENTION_DAYS = 365;

export async function getVolunteers(req, res) {
  try {
    const { department, gender, period, college, branchId, status, search } = req.query;

    const where = {};

    if (department && department !== 'ALL') {
      where.department = department;
    }
    if (gender && gender !== 'ALL') {
      where.gender = gender;
    }
    if (period && period !== 'ALL') {
      where.period = period;
    }
    if (branchId && branchId !== 'ALL') {
      where.branchId = branchId;
    }
    if (status && status !== 'ALL') {
      where.status = status;
    }

    if (college && college.trim()) {
      where.collegeName = {
        contains: college.trim()
      };
    }

    if (search && search.trim()) {
      const s = search.trim();
      where.OR = [
        { user: { name: { contains: s } } },
        { user: { email: { contains: s } } },
        { collegeName: { contains: s } },
        { skills: { contains: s } }
      ];
    }

    const volunteers = await prisma.volunteer.findMany({
      where,
      include: {
        user: true,
        branch: true,
        centerHistories: {
          include: { branch: true },
          orderBy: { startDate: 'desc' }
        },
        _count: {
          select: { schedules: true, attendances: true }
        }
      },
      orderBy: { createdAt: 'desc' }
    });

    const now = new Date();

    // Enrich with retention policy calculations and progress metrics
    const enriched = volunteers.map((v) => {
      const daysRetained = getDaysDifference(v.createdAt, now);
      const eligibleDate = new Date(v.createdAt);
      eligibleDate.setDate(eligibleDate.getDate() + MIN_RETENTION_DAYS);
      const isEligibleForDeletion = daysRetained >= MIN_RETENTION_DAYS;
      const progressPct = Math.min(100, Math.round(((v.hoursLogged || 0) / (v.targetHours || 50)) * 100));

      return {
        ...v,
        progressPct,
        retention: {
          daysRetained,
          minRetentionDays: MIN_RETENTION_DAYS,
          isEligibleForDeletion,
          eligibleDeletionDate: eligibleDate.toISOString().split('T')[0],
          daysRemainingForDeletion: isEligibleForDeletion ? 0 : MIN_RETENTION_DAYS - daysRetained
        }
      };
    });

    return res.json({ volunteers: enriched });
  } catch (error) {
    console.error('Error fetching volunteers:', error);
    return res.status(500).json({ error: 'Failed to fetch volunteers directory' });
  }
}

export async function getVolunteerById(req, res) {
  try {
    const { id } = req.params;
    const volunteer = await prisma.volunteer.findUnique({
      where: { id },
      include: {
        user: true,
        branch: true,
        centerHistories: {
          include: { branch: true },
          orderBy: { startDate: 'desc' }
        },
        schedules: {
          include: { branch: true },
          orderBy: { date: 'desc' },
          take: 20
        },
        attendances: {
          include: { branch: true },
          orderBy: { date: 'desc' },
          take: 30
        }
      }
    });

    if (!volunteer) {
      return res.status(404).json({ error: 'Volunteer not found' });
    }

    const now = new Date();
    const daysRetained = getDaysDifference(volunteer.createdAt, now);
    const eligibleDate = new Date(volunteer.createdAt);
    eligibleDate.setDate(eligibleDate.getDate() + MIN_RETENTION_DAYS);
    const isEligibleForDeletion = daysRetained >= MIN_RETENTION_DAYS;
    const progressPct = Math.min(100, Math.round(((volunteer.hoursLogged || 0) / (volunteer.targetHours || 50)) * 100));

    return res.json({
      volunteer: {
        ...volunteer,
        progressPct,
        retention: {
          daysRetained,
          minRetentionDays: MIN_RETENTION_DAYS,
          isEligibleForDeletion,
          eligibleDeletionDate: eligibleDate.toISOString().split('T')[0],
          daysRemainingForDeletion: isEligibleForDeletion ? 0 : MIN_RETENTION_DAYS - daysRetained
        }
      }
    });
  } catch (error) {
    console.error('Error fetching volunteer details:', error);
    return res.status(500).json({ error: 'Failed to fetch volunteer details' });
  }
}

export async function createVolunteer(req, res) {
  try {
    const {
      name,
      email,
      phone,
      password,
      gender,
      department,
      collegeName,
      period,
      startDate,
      endDate,
      branchId,
      skills,
      availability,
      targetHours
    } = req.body;

    if (!name || !email || !branchId) {
      return res.status(400).json({ error: 'Name, email, and branch are required.' });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const existing = await prisma.user.findFirst({ where: { email: normalizedEmail } });
    if (existing) {
      return res.status(400).json({ error: 'A user with this email already exists.' });
    }

    const hashedPassword = await bcrypt.hash(password || 'password123', 10);
    const user = await prisma.user.create({
      data: {
        name: name.trim(),
        email: normalizedEmail,
        password: hashedPassword,
        phone: phone || null,
        role: 'VOLUNTEER',
        branchId,
        avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${name.replace(/\s+/g, '')}`
      }
    });

    const volunteer = await prisma.volunteer.create({
      data: {
        userId: user.id,
        branchId,
        gender: gender || 'OTHER',
        department: department || 'TEACHING',
        collegeName: collegeName ? collegeName.trim() : 'Bangalore University',
        period: period || '3 Months',
        startDate: startDate || new Date().toISOString().split('T')[0],
        endDate: endDate || null,
        skills: skills || 'General Volunteer Mentoring',
        availability: availability || 'Weekends (Sat-Sun)',
        targetHours: parseFloat(targetHours) || 50.0,
        hoursLogged: 0.0,
        status: 'ACTIVE',
        backgroundCheckPassed: true
      }
    });

    // Record initial deployment center in history
    await prisma.volunteerCenterHistory.create({
      data: {
        volunteerId: volunteer.id,
        branchId,
        startDate: startDate || new Date().toISOString().split('T')[0],
        department: department || 'TEACHING',
        hoursServed: 0.0,
        notes: 'Initial center placement'
      }
    });

    logAuditAction({
      userId: req.user.id,
      userName: req.user.name,
      userRole: req.user.role,
      action: 'CREATE_VOLUNTEER',
      entity: 'VOLUNTEER',
      details: `Onboarded volunteer: ${name} (${normalizedEmail}) - Dept: ${department}, College: ${collegeName}, Branch ID: ${branchId}`
    }).catch((e) => console.error(e));

    return res.status(201).json({ volunteer });
  } catch (error) {
    console.error('Error creating volunteer:', error);
    return res.status(500).json({ error: 'Failed to onboard volunteer' });
  }
}

export async function updateVolunteer(req, res) {
  try {
    const { id } = req.params;
    const {
      name,
      phone,
      gender,
      department,
      collegeName,
      period,
      branchId,
      skills,
      availability,
      targetHours,
      status
    } = req.body;

    const existing = await prisma.volunteer.findUnique({
      where: { id },
      include: { user: true }
    });

    if (!existing) {
      return res.status(404).json({ error: 'Volunteer not found' });
    }

    // Check if branch was changed; if so, log new center history
    const branchChanged = branchId && branchId !== existing.branchId;

    if (name || phone) {
      await prisma.user.update({
        where: { id: existing.userId },
        data: {
          name: name ? name.trim() : undefined,
          phone: phone !== undefined ? phone : undefined,
          branchId: branchId || undefined
        }
      });
    }

    const updated = await prisma.volunteer.update({
      where: { id },
      data: {
        branchId: branchId || undefined,
        gender: gender || undefined,
        department: department || undefined,
        collegeName: collegeName ? collegeName.trim() : undefined,
        period: period || undefined,
        skills: skills !== undefined ? skills : undefined,
        availability: availability !== undefined ? availability : undefined,
        targetHours: targetHours ? parseFloat(targetHours) : undefined,
        status: status || undefined
      },
      include: { user: true, branch: true }
    });

    if (branchChanged) {
      await prisma.volunteerCenterHistory.create({
        data: {
          volunteerId: id,
          branchId,
          startDate: new Date().toISOString().split('T')[0],
          department: department || existing.department,
          hoursServed: 0.0,
          notes: `Reassigned from previous center to ${updated.branch?.name}`
        }
      });
    }

    logAuditAction({
      userId: req.user.id,
      userName: req.user.name,
      userRole: req.user.role,
      action: 'UPDATE_VOLUNTEER',
      entity: 'VOLUNTEER',
      details: `Updated volunteer profile: ${existing.user.name}`
    }).catch((e) => console.error(e));

    return res.json({ volunteer: updated });
  } catch (error) {
    console.error('Error updating volunteer:', error);
    return res.status(500).json({ error: 'Failed to update volunteer' });
  }
}

// Archive volunteer (immediate removal from active scheduling, preserving data)
export async function archiveVolunteer(req, res) {
  try {
    const { id } = req.params;
    const volunteer = await prisma.volunteer.update({
      where: { id },
      data: { status: 'ARCHIVED' },
      include: { user: true }
    });

    logAuditAction({
      userId: req.user.id,
      userName: req.user.name,
      userRole: req.user.role,
      action: 'ARCHIVE_VOLUNTEER',
      entity: 'VOLUNTEER',
      details: `Archived volunteer: ${volunteer.user.name} (${volunteer.user.email})`
    }).catch((e) => console.error(e));

    return res.json({ message: 'Volunteer safely archived.', volunteer });
  } catch (error) {
    return res.status(500).json({ error: 'Failed to archive volunteer' });
  }
}

// Manual Deletion with 1-Year Retention Guardrail Check
export async function deleteVolunteer(req, res) {
  try {
    const { id } = req.params;
    const { confirmDelete } = req.body;

    const volunteer = await prisma.volunteer.findUnique({
      where: { id },
      include: { user: true, branch: true }
    });

    if (!volunteer) {
      return res.status(404).json({ error: 'Volunteer not found' });
    }

    const now = new Date();
    const daysRetained = getDaysDifference(volunteer.createdAt, now);
    const eligibleDate = new Date(volunteer.createdAt);
    eligibleDate.setDate(eligibleDate.getDate() + MIN_RETENTION_DAYS);
    const eligibleDateStr = eligibleDate.toISOString().split('T')[0];

    // GUARDRAIL ENFORCEMENT
    if (daysRetained < MIN_RETENTION_DAYS) {
      return res.status(400).json({
        error: `Retention Policy Protected: This record is only ${daysRetained} days old. The mandatory minimum retention period is 1 year (365 days). This record is eligible for deletion on ${eligibleDateStr}. Please use 'Archive' to deactivate.`,
        daysRetained,
        eligibleDeletionDate: eligibleDateStr,
        daysRemaining: MIN_RETENTION_DAYS - daysRetained
      });
    }

    if (confirmDelete !== 'CONFIRM_DELETE') {
      return res.status(400).json({
        error: 'Please provide exact confirmation text "CONFIRM_DELETE" to manually delete this record past its 1-year retention period.'
      });
    }

    // Record complete backup in AuditLog before deletion
    await logAuditAction({
      userId: req.user.id,
      userName: req.user.name,
      userRole: req.user.role,
      action: 'MANUAL_DELETE_VOLUNTEER',
      entity: 'VOLUNTEER',
      details: `Permanently deleted volunteer after 1-year retention (${daysRetained} days retained): ${volunteer.user.name} (${volunteer.user.email}) - College: ${volunteer.collegeName}, Dept: ${volunteer.department}, Branch: ${volunteer.branch?.name}, Hours: ${volunteer.hoursLogged}`
    });

    // Delete volunteer and cascade to user
    await prisma.user.delete({
      where: { id: volunteer.userId }
    });

    return res.json({
      message: `Volunteer ${volunteer.user.name} permanently deleted after fulfilling the 1-year retention requirement.`
    });
  } catch (error) {
    console.error('Delete volunteer error:', error);
    return res.status(500).json({ error: 'Failed to delete volunteer record' });
  }
}

// Deep time progress breakdown by day and hour
export async function getVolunteerTimeProgress(req, res) {
  try {
    const { id } = req.params;
    const volunteer = await prisma.volunteer.findUnique({
      where: { id },
      include: {
        user: true,
        branch: true,
        attendances: {
          include: { branch: true },
          orderBy: { date: 'desc' }
        },
        centerHistories: {
          include: { branch: true },
          orderBy: { startDate: 'desc' }
        }
      }
    });

    if (!volunteer) {
      return res.status(404).json({ error: 'Volunteer not found' });
    }

    // Daily breakdown
    const dailyLogs = volunteer.attendances.map((att) => ({
      id: att.id,
      date: att.date,
      checkIn: att.checkIn || '--',
      checkOut: att.checkOut || '--',
      hoursCalculated: att.hoursCalculated || 0.0,
      branchName: att.branch?.name,
      status: att.status,
      verifiedByQr: att.verifiedByQr,
      isGeoValid: att.isGeoValid
    }));

    // Calculate aggregated metrics
    const todayStr = new Date().toISOString().split('T')[0];
    const todayAtt = volunteer.attendances.find((a) => a.date === todayStr);
    const todayHours = todayAtt?.hoursCalculated || 0.0;

    // Last 7 days hours
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    const weekHours = volunteer.attendances
      .filter((a) => new Date(a.date) >= sevenDaysAgo)
      .reduce((sum, a) => sum + (a.hoursCalculated || 0), 0);

    // Current month hours
    const currentMonthPrefix = todayStr.substring(0, 7);
    const monthHours = volunteer.attendances
      .filter((a) => a.date.startsWith(currentMonthPrefix))
      .reduce((sum, a) => sum + (a.hoursCalculated || 0), 0);

    const totalHoursLogged = volunteer.hoursLogged || 0.0;
    const targetHours = volunteer.targetHours || 50.0;
    const progressPct = Math.min(100, Math.round((totalHoursLogged / targetHours) * 100));

    // Hours served per center
    const centerBreakdown = volunteer.centerHistories.map((ch) => ({
      branchName: ch.branch?.name,
      branchCode: ch.branch?.code,
      startDate: ch.startDate,
      endDate: ch.endDate || 'Present',
      hoursServed: ch.hoursServed || 0.0,
      notes: ch.notes
    }));

    return res.json({
      volunteerName: volunteer.user.name,
      department: volunteer.department,
      collegeName: volunteer.collegeName,
      period: volunteer.period,
      summary: {
        todayHours: parseFloat(todayHours.toFixed(2)),
        weekHours: parseFloat(weekHours.toFixed(2)),
        monthHours: parseFloat(monthHours.toFixed(2)),
        totalHoursLogged: parseFloat(totalHoursLogged.toFixed(2)),
        targetHours,
        progressPct
      },
      dailyLogs,
      centerBreakdown
    });
  } catch (error) {
    console.error('Progress calculation error:', error);
    return res.status(500).json({ error: 'Failed to compute volunteer time progress' });
  }
}

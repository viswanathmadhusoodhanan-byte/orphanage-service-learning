import prisma from '../utils/prisma.js';
import { logAuditAction } from '../middleware/auditLogger.js';

// Helper to convert time strings (e.g. "09:30 AM" or "14:00") to minutes for duration math
function parseTimeToMinutes(timeStr) {
  if (!timeStr) return 0;
  const match = timeStr.match(/(\d+):(\d+)\s*(AM|PM)?/i);
  if (!match) return 0;
  let hours = parseInt(match[1], 10);
  const minutes = parseInt(match[2], 10);
  const modifier = match[3] ? match[3].toUpperCase() : null;

  if (modifier === 'PM' && hours < 12) hours += 12;
  if (modifier === 'AM' && hours === 12) hours = 0;
  return hours * 60 + minutes;
}

export function calculatePlannedHours(startTime, endTime) {
  const startMins = parseTimeToMinutes(startTime);
  const endMins = parseTimeToMinutes(endTime);
  if (endMins > startMins) {
    return parseFloat(((endMins - startMins) / 60).toFixed(2));
  }
  return 4.0; // fallback standard shift 4 hours
}

export async function getSchedules(req, res) {
  try {
    const { branchId, date, startDate, endDate, volunteerId, department, status } = req.query;

    const where = {};

    if (branchId && branchId !== 'ALL') {
      where.branchId = branchId;
    }
    if (volunteerId && volunteerId !== 'ALL') {
      where.volunteerId = volunteerId;
    }
    if (department && department !== 'ALL') {
      where.department = department;
    }
    if (status && status !== 'ALL') {
      where.status = status;
    }

    if (date) {
      where.date = date;
    } else if (startDate && endDate) {
      where.date = {
        gte: startDate,
        lte: endDate
      };
    }

    const schedules = await prisma.schedule.findMany({
      where,
      include: {
        volunteer: {
          include: { user: true }
        },
        branch: true
      },
      orderBy: [
        { date: 'asc' },
        { startTime: 'asc' }
      ]
    });

    return res.json({ schedules });
  } catch (error) {
    console.error('Error fetching schedules:', error);
    return res.status(500).json({ error: 'Failed to retrieve schedule timetable' });
  }
}

export async function createSchedule(req, res) {
  try {
    const {
      volunteerId,
      branchId,
      date,
      startTime,
      endTime,
      department,
      taskDescription,
      hoursPlanned
    } = req.body;

    if (!volunteerId || !branchId || !date || !startTime || !endTime) {
      return res.status(400).json({
        error: 'Volunteer, Branch, Date, Start Time, and End Time are required.'
      });
    }

    // Check for existing overlapping schedule for this volunteer on the same date
    const existing = await prisma.schedule.findFirst({
      where: {
        volunteerId,
        date,
        status: { notIn: ['CANCELLED'] }
      }
    });

    if (existing) {
      return res.status(400).json({
        error: `Schedule Conflict: This volunteer already has a shift assigned on ${date} (${existing.startTime} - ${existing.endTime}) at a branch.`
      });
    }

    const calculatedHours = hoursPlanned ? parseFloat(hoursPlanned) : calculatePlannedHours(startTime, endTime);

    const schedule = await prisma.schedule.create({
      data: {
        volunteerId,
        branchId,
        date,
        startTime,
        endTime,
        department: department || 'TEACHING',
        taskDescription: taskDescription || 'Volunteer shift assignment',
        hoursPlanned: calculatedHours,
        status: 'SCHEDULED',
        assignedBy: req.user.name || 'HR Admin'
      },
      include: {
        volunteer: { include: { user: true } },
        branch: true
      }
    });

    logAuditAction({
      userId: req.user.id,
      userName: req.user.name,
      userRole: req.user.role,
      action: 'CREATE_SCHEDULE',
      entity: 'SCHEDULE',
      details: `Scheduled volunteer ${schedule.volunteer.user.name} on ${date} (${startTime}-${endTime}) at ${schedule.branch.name} for ${department}`
    }).catch((e) => console.error(e));

    return res.status(201).json({ schedule });
  } catch (error) {
    console.error('Create schedule error:', error);
    return res.status(500).json({ error: 'Failed to create schedule shift' });
  }
}

export async function updateSchedule(req, res) {
  try {
    const { id } = req.params;
    const {
      date,
      startTime,
      endTime,
      department,
      taskDescription,
      status,
      hoursActual
    } = req.body;

    const existing = await prisma.schedule.findUnique({
      where: { id },
      include: { volunteer: { include: { user: true } }, branch: true }
    });

    if (!existing) {
      return res.status(404).json({ error: 'Schedule not found' });
    }

    let calculatedHours = existing.hoursPlanned;
    if (startTime || endTime) {
      calculatedHours = calculatePlannedHours(startTime || existing.startTime, endTime || existing.endTime);
    }

    const updated = await prisma.schedule.update({
      where: { id },
      data: {
        date: date || undefined,
        startTime: startTime || undefined,
        endTime: endTime || undefined,
        department: department || undefined,
        taskDescription: taskDescription !== undefined ? taskDescription : undefined,
        status: status || undefined,
        hoursPlanned: calculatedHours,
        hoursActual: hoursActual !== undefined ? parseFloat(hoursActual) : undefined
      },
      include: {
        volunteer: { include: { user: true } },
        branch: true
      }
    });

    logAuditAction({
      userId: req.user.id,
      userName: req.user.name,
      userRole: req.user.role,
      action: 'UPDATE_SCHEDULE',
      entity: 'SCHEDULE',
      details: `Updated schedule #${id} (${updated.volunteer.user.name} on ${updated.date}) - Status: ${updated.status}`
    }).catch((e) => console.error(e));

    return res.json({ schedule: updated });
  } catch (error) {
    console.error('Update schedule error:', error);
    return res.status(500).json({ error: 'Failed to update schedule' });
  }
}

export async function deleteSchedule(req, res) {
  try {
    const { id } = req.params;
    const existing = await prisma.schedule.findUnique({
      where: { id },
      include: { volunteer: { include: { user: true } } }
    });

    if (!existing) {
      return res.status(404).json({ error: 'Schedule not found' });
    }

    await prisma.schedule.delete({ where: { id } });

    logAuditAction({
      userId: req.user.id,
      userName: req.user.name,
      userRole: req.user.role,
      action: 'DELETE_SCHEDULE',
      entity: 'SCHEDULE',
      details: `Removed shift on ${existing.date} for ${existing.volunteer.user.name}`
    }).catch((e) => console.error(e));

    return res.json({ message: 'Schedule removed successfully.' });
  } catch (error) {
    return res.status(500).json({ error: 'Failed to delete schedule' });
  }
}

import prisma from '../utils/prisma.js';
import { logAuditAction } from '../middleware/auditLogger.js';

export async function getLeaveRequests(req, res) {
  try {
    const { branchId, status } = req.query;
    const where = {};
    if (branchId) where.branchId = branchId;
    if (status) where.status = status;

    const leaves = await prisma.leaveRequest.findMany({
      where,
      include: { user: true, branch: true },
      orderBy: { createdAt: 'desc' }
    });

    const overtimes = await prisma.overtimeRequest.findMany({
      where,
      include: { user: true, branch: true },
      orderBy: { createdAt: 'desc' }
    });

    return res.json({ leaves, overtimes });
  } catch (error) {
    return res.status(500).json({ error: 'Failed to fetch leave requests' });
  }
}

export async function createLeaveRequest(req, res) {
  try {
    const { leaveType, startDate, endDate, reason } = req.body;
    const userId = req.user.id;
    const branchId = req.user.branchId || (await prisma.branch.findFirst()).id;

    const leave = await prisma.leaveRequest.create({
      data: {
        userId,
        branchId,
        leaveType: leaveType || 'CASUAL',
        startDate,
        endDate,
        reason,
        status: 'PENDING'
      }
    });

    logAuditAction({
      userId,
      userName: req.user.name,
      userRole: req.user.role,
      action: 'SUBMIT_LEAVE_REQUEST',
      entity: 'LEAVE',
      details: `Submitted ${leaveType} leave from ${startDate} to ${endDate}`
    }).catch(e => console.error(e));

    return res.status(201).json({ leave });
  } catch (error) {
    return res.status(500).json({ error: 'Failed to submit leave request' });
  }
}

export async function updateLeaveStatus(req, res) {
  try {
    const { id } = req.params;
    const { status } = req.body; // APPROVED or REJECTED

    const leave = await prisma.leaveRequest.update({
      where: { id },
      data: {
        status,
        approvedBy: req.user.name
      },
      include: { user: true }
    });

    logAuditAction({
      userId: req.user.id,
      userName: req.user.name,
      userRole: req.user.role,
      action: 'UPDATE_LEAVE_STATUS',
      entity: 'LEAVE',
      details: `${status} leave request for ${leave.user.name}`
    }).catch(e => console.error(e));

    return res.json({ leave });
  } catch (error) {
    return res.status(500).json({ error: 'Failed to update leave status' });
  }
}

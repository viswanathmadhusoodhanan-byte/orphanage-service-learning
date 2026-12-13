import prisma from '../utils/prisma.js';

export async function logAuditAction({ userId, userName, userRole, action, entity, details }) {
  try {
    await prisma.auditLog.create({
      data: {
        userId: userId || null,
        userName: userName || 'SYSTEM',
        userRole: userRole || 'SYSTEM',
        action,
        entity,
        details: typeof details === 'object' ? JSON.stringify(details) : details
      }
    });
  } catch (err) {
    console.error('Failed to record audit log:', err.message);
  }
}

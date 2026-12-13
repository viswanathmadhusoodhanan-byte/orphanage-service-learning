import prisma from '../utils/prisma.js';

export async function getAuditLogs(req, res) {
  try {
    const logs = await prisma.auditLog.findMany({
      orderBy: { createdAt: 'desc' },
      take: 100
    });
    return res.json({ logs });
  } catch (error) {
    return res.status(500).json({ error: 'Failed to fetch audit logs' });
  }
}

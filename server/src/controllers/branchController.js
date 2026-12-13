import prisma from '../utils/prisma.js';
import { logAuditAction } from '../middleware/auditLogger.js';

export async function getBranches(req, res) {
  try {
    const branches = await prisma.branch.findMany({
      include: {
        _count: {
          select: { users: true, attendances: true, volunteers: true }
        }
      },
      orderBy: { code: 'asc' }
    });
    return res.json({ branches });
  } catch (error) {
    console.error('Error fetching branches:', error);
    return res.status(500).json({ error: 'Failed to fetch branches' });
  }
}

export async function getBranchById(req, res) {
  try {
    const { id } = req.params;
    const branch = await prisma.branch.findUnique({
      where: { id },
      include: {
        users: {
          include: { staff: true, volunteer: true, internship: true }
        },
        attendances: {
          take: 10,
          orderBy: { date: 'desc' },
          include: { user: true }
        }
      }
    });

    if (!branch) {
      return res.status(404).json({ error: 'Branch not found' });
    }
    return res.json({ branch });
  } catch (error) {
    return res.status(500).json({ error: 'Error fetching branch details' });
  }
}

export async function createBranch(req, res) {
  try {
    const { code, name, city, address, latitude, longitude, phone, email, capacity, currentChildren } = req.body;

    const existing = await prisma.branch.findUnique({ where: { code } });
    if (existing) {
      return res.status(400).json({ error: 'Branch code already exists' });
    }

    const branch = await prisma.branch.create({
      data: {
        code,
        name,
        city,
        address,
        latitude: parseFloat(latitude),
        longitude: parseFloat(longitude),
        phone,
        email,
        capacity: parseInt(capacity) || 50,
        currentChildren: parseInt(currentChildren) || 0
      }
    });

    await logAuditAction({
      userId: req.user.id,
      userName: req.user.name,
      userRole: req.user.role,
      action: 'CREATE_BRANCH',
      entity: 'BRANCH',
      details: `Created new branch: ${branch.name} (${branch.code})`
    });

    return res.status(201).json({ branch });
  } catch (error) {
    return res.status(500).json({ error: 'Failed to create branch' });
  }
}

import bcrypt from 'bcryptjs';
import prisma from '../utils/prisma.js';
import { logAuditAction } from '../middleware/auditLogger.js';

export async function getEmployees(req, res) {
  try {
    const { branchId, role, search } = req.query;

    const where = {};
    if (branchId) where.branchId = branchId;
    if (role) where.role = role;
    if (search) {
      where.OR = [
        { name: { contains: search } },
        { email: { contains: search } }
      ];
    }

    const users = await prisma.user.findMany({
      where,
      include: { branch: true, staff: true, volunteer: true, internship: true },
      orderBy: { createdAt: 'desc' }
    });

    return res.json({ employees: users });
  } catch (error) {
    console.error('Error fetching employees:', error);
    return res.status(500).json({ error: 'Failed to fetch employees' });
  }
}

export async function createEmployee(req, res) {
  try {
    const { name, email, password, role, branchId, phone, department, designation, salary, employeeCode } = req.body;

    const normalizedEmail = (email || '').trim().toLowerCase();

    const existingUser = await prisma.user.findFirst({ where: { email: normalizedEmail } });
    if (existingUser) {
      return res.status(400).json({ error: 'Email already registered' });
    }

    const hashedPassword = await bcrypt.hash(password || 'password123', 10);
    const user = await prisma.user.create({
      data: {
        name,
        email: normalizedEmail,
        password: hashedPassword,
        role: role || 'STAFF',
        phone,
        branchId,
        avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${name.replace(/\s+/g, '')}`
      }
    });

    if (role === 'STAFF' || role === 'BRANCH_HR') {
      await prisma.staff.create({
        data: {
          userId: user.id,
          employeeCode: employeeCode || `EMP-${Math.floor(100 + Math.random() * 900)}`,
          department: department || 'General Care',
          designation: designation || 'Caregiver',
          joinDate: new Date().toISOString().split('T')[0],
          salary: parseFloat(salary) || 30000.0,
          status: 'ACTIVE'
        }
      });
    } else if (role === 'VOLUNTEER') {
      await prisma.volunteer.create({
        data: {
          userId: user.id,
          branchId,
          skills: 'General Volunteer Support',
          availability: 'Weekends',
          hoursLogged: 0,
          backgroundCheckPassed: true
        }
      });
    }

    logAuditAction({
      userId: req.user.id,
      userName: req.user.name,
      userRole: req.user.role,
      action: 'CREATE_EMPLOYEE',
      entity: 'USER',
      details: `Created new ${role}: ${name} (${normalizedEmail})`
    }).catch(e => console.error(e));

    return res.status(201).json({ user });
  } catch (error) {
    console.error('Error creating employee:', error);
    return res.status(500).json({ error: 'Failed to create employee' });
  }
}

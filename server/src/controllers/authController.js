import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import prisma from '../utils/prisma.js';
import { JWT_SECRET } from '../middleware/auth.js';
import { logAuditAction } from '../middleware/auditLogger.js';

export async function login(req, res) {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const user = await prisma.user.findFirst({
      where: {
        email: {
          equals: normalizedEmail
        }
      },
      include: {
        branch: true,
        volunteer: {
          include: {
            centerHistories: true
          }
        }
      }
    });

    if (!user) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    const isValidPassword = await bcrypt.compare(password, user.password);
    if (!isValidPassword) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    const token = jwt.sign(
      {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        branchId: user.branchId,
        branchName: user.branch?.name
      },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

    // Asynchronously log audit action without blocking response
    logAuditAction({
      userId: user.id,
      userName: user.name,
      userRole: user.role,
      action: 'USER_LOGIN',
      entity: 'AUTH',
      details: `Logged in to Volunteer HR Hub for branch: ${user.branch?.name || 'All Branches'}`
    }).catch(e => console.error('Audit log error:', e));

    return res.json({
      token,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        avatar: user.avatar,
        branchId: user.branchId,
        branch: user.branch,
        volunteer: user.volunteer
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    return res.status(500).json({ error: 'Server error during login: ' + (error.message || 'Unknown error') });
  }
}

export async function getCurrentUser(req, res) {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
      include: {
        branch: true,
        volunteer: {
          include: {
            centerHistories: true
          }
        }
      }
    });

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    const { password, ...userData } = user;
    return res.json({ user: userData });
  } catch (error) {
    return res.status(500).json({ error: 'Failed to fetch current user' });
  }
}

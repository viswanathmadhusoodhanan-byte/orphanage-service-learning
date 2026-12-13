import express from 'express';
import { login, getCurrentUser } from '../controllers/authController.js';
import { getBranches, getBranchById, createBranch } from '../controllers/branchController.js';
import {
  getVolunteers,
  getVolunteerById,
  createVolunteer,
  updateVolunteer,
  archiveVolunteer,
  deleteVolunteer,
  getVolunteerTimeProgress
} from '../controllers/volunteerController.js';
import {
  getSchedules,
  createSchedule,
  updateSchedule,
  deleteSchedule
} from '../controllers/scheduleController.js';
import {
  checkInAttendance,
  checkOutAttendance,
  adjustAttendanceTime,
  getAttendanceHistory
} from '../controllers/attendanceController.js';
import { getDashboardStats, exportAttendanceExcel } from '../controllers/reportController.js';
import { getAuditLogs } from '../controllers/auditController.js';
import { authenticateToken, authorizeRoles } from '../middleware/auth.js';

const router = express.Router();

// Public / Auth
router.post('/auth/login', login);
router.get('/auth/me', authenticateToken, getCurrentUser);

// Dashboard Metrics (Volunteers, Schedules, Branch Deployments)
router.get('/dashboard/stats', authenticateToken, getDashboardStats);

// 12 Orphanage Branches
router.get('/branches', authenticateToken, getBranches);
router.get('/branches/:id', authenticateToken, getBranchById);
router.post('/branches', authenticateToken, authorizeRoles('SUPER_ADMIN'), createBranch);

// Volunteer Directory & Filtering (Dept, Gender, Period, College)
router.get('/volunteers', authenticateToken, getVolunteers);
router.get('/volunteers/:id', authenticateToken, getVolunteerById);
router.post('/volunteers', authenticateToken, authorizeRoles('SUPER_ADMIN', 'BRANCH_HR'), createVolunteer);
router.put('/volunteers/:id', authenticateToken, authorizeRoles('SUPER_ADMIN', 'BRANCH_HR'), updateVolunteer);
router.put('/volunteers/:id/archive', authenticateToken, authorizeRoles('SUPER_ADMIN', 'BRANCH_HR'), archiveVolunteer);
router.delete('/volunteers/:id', authenticateToken, authorizeRoles('SUPER_ADMIN'), deleteVolunteer); // 1-year retention guardrail enforced
router.get('/volunteers/:id/progress', authenticateToken, getVolunteerTimeProgress); // Hours by day & hour

// Timetable & Schedule Maker
router.get('/schedules', authenticateToken, getSchedules);
router.post('/schedules', authenticateToken, authorizeRoles('SUPER_ADMIN', 'BRANCH_HR'), createSchedule);
router.put('/schedules/:id', authenticateToken, authorizeRoles('SUPER_ADMIN', 'BRANCH_HR'), updateSchedule);
router.delete('/schedules/:id', authenticateToken, authorizeRoles('SUPER_ADMIN', 'BRANCH_HR'), deleteSchedule);

// QR Attendance Workflow (Check-in, Check-out, Elapsed Hours Calculation, Manual Adjustments)
router.post('/attendance/check-in', authenticateToken, checkInAttendance);
router.post('/attendance/check-out', authenticateToken, checkOutAttendance);
router.put('/attendance/:id/adjust', authenticateToken, authorizeRoles('SUPER_ADMIN', 'BRANCH_HR'), adjustAttendanceTime);
router.get('/attendance/history', authenticateToken, getAttendanceHistory);

// Reports & Excel Export
router.get('/reports/excel/attendance', authenticateToken, exportAttendanceExcel);

// Security & Deletion Audit Trail
router.get('/audit-logs', authenticateToken, authorizeRoles('SUPER_ADMIN'), getAuditLogs);

export default router;

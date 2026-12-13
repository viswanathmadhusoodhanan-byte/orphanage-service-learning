import prisma from '../utils/prisma.js';
import { generateAttendanceExcelReport } from '../utils/excelExporter.js';

export async function getDashboardStats(req, res) {
  try {
    const totalBranches = await prisma.branch.count();
    const totalVolunteers = await prisma.volunteer.count();
    const activeVolunteers = await prisma.volunteer.count({ where: { status: 'ACTIVE' } });
    const archivedVolunteers = await prisma.volunteer.count({ where: { status: 'ARCHIVED' } });

    // Aggregate total hours logged by all volunteers
    const totalHoursAggregate = await prisma.volunteer.aggregate({
      _sum: { hoursLogged: true }
    });
    const totalHoursLogged = parseFloat((totalHoursAggregate._sum.hoursLogged || 0).toFixed(2));

    const todayStr = new Date().toISOString().split('T')[0];

    // Today's scheduled shifts
    const todaySchedulesCount = await prisma.schedule.count({
      where: { date: todayStr }
    });

    // Today's check-ins
    const todayCheckedInCount = await prisma.attendance.count({
      where: { date: todayStr }
    });

    // Department distribution of volunteers
    const departments = ['TEACHING', 'HEALTHCARE', 'ARTS_CRAFTS', 'SPORTS', 'IT_TECH', 'COUNSELING', 'LOGISTICS', 'CHILD_WELFARE'];
    const departmentDistribution = await Promise.all(
      departments.map(async (dept) => {
        const count = await prisma.volunteer.count({ where: { department: dept } });
        return { name: dept.replace('_', ' '), count };
      })
    );

    // Branch stats for volunteer deployments
    const branches = await prisma.branch.findMany({
      include: {
        _count: {
          select: { volunteers: true, attendances: true, schedules: true }
        }
      },
      orderBy: { code: 'asc' }
    });

    const branchStats = branches.map((b) => ({
      id: b.id,
      code: b.code,
      name: b.name,
      city: b.city,
      lat: b.latitude,
      lng: b.longitude,
      capacity: b.capacity,
      children: b.currentChildren,
      volunteerCount: b._count.volunteers,
      attendanceCount: b._count.attendances,
      scheduleCount: b._count.schedules
    }));

    return res.json({
      metrics: {
        totalBranches,
        totalVolunteers,
        activeVolunteers,
        archivedVolunteers,
        totalHoursLogged,
        todaySchedulesCount,
        todayCheckedInCount
      },
      departmentDistribution,
      branchStats
    });
  } catch (error) {
    console.error('Error fetching dashboard stats:', error);
    return res.status(500).json({ error: 'Failed to fetch dashboard metrics' });
  }
}

export async function exportAttendanceExcel(req, res) {
  try {
    const records = await prisma.attendance.findMany({
      include: { user: true, branch: true, volunteer: true },
      orderBy: { date: 'desc' }
    });

    const buffer = await generateAttendanceExcelReport(records);

    res.setHeader(
      'Content-Type',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    );
    res.setHeader(
      'Content-Disposition',
      'attachment; filename=Volunteer_Attendance_Report.xlsx'
    );

    return res.send(buffer);
  } catch (error) {
    console.error('Excel Export Error:', error);
    return res.status(500).json({ error: 'Failed to export Excel report' });
  }
}

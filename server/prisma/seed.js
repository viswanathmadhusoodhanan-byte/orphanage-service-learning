import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding Volunteer HR & Schedule Operations System (12 Branches)...');

  // Clean old data
  await prisma.notification.deleteMany();
  await prisma.auditLog.deleteMany();
  await prisma.attendance.deleteMany();
  await prisma.schedule.deleteMany();
  await prisma.volunteerCenterHistory.deleteMany();
  await prisma.volunteer.deleteMany();
  await prisma.user.deleteMany();
  await prisma.branch.deleteMany();

  // 1. Seed 12 Regional Orphanage Branches across Karnataka
  const branchesData = [
    { code: 'BLR-01', name: 'Bangalore Central Hope Home', city: 'Bangalore', address: '42 MG Road, Indiranagar', latitude: 12.9716, longitude: 77.5946, phone: '+91 80 2520 1100', email: 'blr.hope@orphanage.org', capacity: 120, currentChildren: 98 },
    { code: 'MYS-02', name: 'Mysore Sunshine Home', city: 'Mysore', address: '18 Jayalakshmipuram', latitude: 12.2958, longitude: 76.6394, phone: '+91 821 241 2200', email: 'mys.sun@orphanage.org', capacity: 80, currentChildren: 65 },
    { code: 'MNG-03', name: 'Mangalore Coastal Haven', city: 'Mangalore', address: '9 Kadri Park Road', latitude: 12.9141, longitude: 74.8560, phone: '+91 824 221 3300', email: 'mng.haven@orphanage.org', capacity: 70, currentChildren: 58 },
    { code: 'HBL-04', name: 'Hubli Horizon Shelter', city: 'Hubli', address: '55 Vidyanagar Main', latitude: 15.3647, longitude: 75.1240, phone: '+91 836 235 4400', email: 'hbl.horizon@orphanage.org', capacity: 60, currentChildren: 48 },
    { code: 'BGM-05', name: 'Belgaum Unity Center', city: 'Belgaum', address: '12 Tilakwadi North', latitude: 15.8497, longitude: 74.4977, phone: '+91 831 240 5500', email: 'bgm.unity@orphanage.org', capacity: 65, currentChildren: 50 },
    { code: 'DVG-06', name: 'Davanagere Peace Home', city: 'Davanagere', address: '88 MCC B Block', latitude: 14.4673, longitude: 75.9241, phone: '+91 8192 220 6600', email: 'dvg.peace@orphanage.org', capacity: 55, currentChildren: 42 },
    { code: 'GLB-07', name: 'Gulbarga Oasis Home', city: 'Gulbarga', address: '31 Super Market Area', latitude: 17.3297, longitude: 76.8343, phone: '+91 8472 250 7700', email: 'glb.oasis@orphanage.org', capacity: 75, currentChildren: 62 },
    { code: 'SMG-08', name: 'Shimoga Angels Shelter', city: 'Shimoga', address: '14 Gopala Extension', latitude: 13.9299, longitude: 75.5681, phone: '+91 8182 270 8800', email: 'smg.angels@orphanage.org', capacity: 50, currentChildren: 39 },
    { code: 'TMK-09', name: 'Tumkur Lighthouse Home', city: 'Tumkur', address: '22 B H Road', latitude: 13.3379, longitude: 77.1173, phone: '+91 816 225 9900', email: 'tmk.light@orphanage.org', capacity: 60, currentChildren: 45 },
    { code: 'HSN-10', name: 'Hassan Warmth Center', city: 'Hassan', address: '7 Sampige Road', latitude: 13.0068, longitude: 76.1004, phone: '+91 8172 230 1010', email: 'hsn.warmth@orphanage.org', capacity: 50, currentChildren: 36 },
    { code: 'UDP-11', name: 'Udupi Joy Shelter', city: 'Udupi', address: '19 Manipal Main Road', latitude: 13.3409, longitude: 74.7421, phone: '+91 820 257 1111', email: 'udp.joy@orphanage.org', capacity: 55, currentChildren: 40 },
    { code: 'BLY-12', name: 'Bellary Care Home', city: 'Bellary', address: '4 Cantonment Ring Road', latitude: 15.1394, longitude: 76.9214, phone: '+91 8392 260 1212', email: 'bly.care@orphanage.org', capacity: 65, currentChildren: 52 }
  ];

  const createdBranches = [];
  for (const b of branchesData) {
    const branch = await prisma.branch.create({ data: b });
    createdBranches.push(branch);
  }

  const hashedPassword = await bcrypt.hash('admin123', 10);
  const volunteerPassword = await bcrypt.hash('password123', 10);

  // 2. Super Admin & Branch HR
  const adminUser = await prisma.user.create({
    data: {
      email: 'admin@orphanage.org',
      password: hashedPassword,
      name: 'Dr. Ramesh K. (Executive HR)',
      role: 'SUPER_ADMIN',
      phone: '+91 98450 12345',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=250&q=80',
      branchId: createdBranches[0].id
    }
  });

  const branchHr = await prisma.user.create({
    data: {
      email: 'sunita.blr@orphanage.org',
      password: volunteerPassword,
      name: 'Sunita Rao (Bangalore HR)',
      role: 'BRANCH_HR',
      phone: '+91 98451 99887',
      avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=SunitaRao',
      branchId: createdBranches[0].id
    }
  });

  // 3. Seed Realistic Volunteers with Department, Gender, Period, College & History
  const volunteersList = [
    {
      name: 'Pooja Hegde',
      email: 'pooja.vol@gmail.com',
      gender: 'FEMALE',
      dept: 'TEACHING',
      college: 'Christ University',
      period: '6 Months',
      skills: 'English Literature, Mathematics, Creative Writing',
      availability: 'Mon, Wed, Fri (10 AM - 2 PM)',
      branchIdx: 0,
      hours: 48.5,
      target: 60.0,
      createdAt: new Date('2026-06-15')
    },
    {
      name: 'Vikram Seth',
      email: 'vikram.vol@gmail.com',
      gender: 'MALE',
      dept: 'ARTS_CRAFTS',
      college: 'Bangalore University',
      period: '3 Months',
      skills: 'Clay Modeling, Watercolor Painting, Origami',
      availability: 'Weekends (Sat-Sun 10 AM - 4 PM)',
      branchIdx: 0,
      hours: 36.0,
      target: 50.0,
      createdAt: new Date('2026-08-01')
    },
    {
      name: 'Dr. Aarav Mehta',
      email: 'aarav.vol@iisc.ac.in',
      gender: 'MALE',
      dept: 'IT_TECH',
      college: 'IISc Bangalore',
      period: '1 Year',
      skills: 'Coding for Kids, Digital Literacy, Scratch Programming',
      availability: 'Tue, Thu (2 PM - 6 PM)',
      branchIdx: 0,
      hours: 92.0,
      target: 100.0,
      createdAt: new Date('2025-08-10') // > 1 year old to demonstrate retention policy & manual delete!
    },
    {
      name: 'Sneha Roy',
      email: 'sneha.vol@manipal.edu',
      gender: 'FEMALE',
      dept: 'HEALTHCARE',
      college: 'Manipal Academy',
      period: '3 Months',
      skills: 'First Aid, Child Nutrition, Hygiene Awareness',
      availability: 'Sat, Sun (9 AM - 1 PM)',
      branchIdx: 2,
      hours: 24.5,
      target: 40.0,
      createdAt: new Date('2026-09-01')
    },
    {
      name: 'Rahul Joshi',
      email: 'rahul.vol@rvce.edu.in',
      gender: 'MALE',
      dept: 'SPORTS',
      college: 'RV College of Engineering',
      period: '6 Months',
      skills: 'Football Coaching, Track Athletics, Yoga',
      availability: 'Daily Evenings (4 PM - 6 PM)',
      branchIdx: 1,
      hours: 42.0,
      target: 50.0,
      createdAt: new Date('2026-07-20')
    },
    {
      name: 'Divya Gowda',
      email: 'divya.vol@stjosephs.edu',
      gender: 'FEMALE',
      dept: 'COUNSELING',
      college: "St. Joseph's College",
      period: '1 Year',
      skills: 'Child Psychology, Behavioral Mentorship, Storytelling',
      availability: 'Mon, Thu (11 AM - 3 PM)',
      branchIdx: 0,
      hours: 68.0,
      target: 80.0,
      createdAt: new Date('2026-01-10')
    },
    {
      name: 'Kiran Deep',
      email: 'kiran.vol@gmail.com',
      gender: 'OTHER',
      dept: 'LOGISTICS',
      college: 'National College Bangalore',
      period: '1 Month',
      skills: 'Inventory Coordination, Food Drive Distribution',
      availability: 'Sundays (9 AM - 5 PM)',
      branchIdx: 3,
      hours: 16.0,
      target: 20.0,
      createdAt: new Date('2026-10-01')
    }
  ];

  const createdVolunteers = [];

  for (const v of volunteersList) {
    const user = await prisma.user.create({
      data: {
        name: v.name,
        email: v.email,
        password: volunteerPassword,
        role: 'VOLUNTEER',
        phone: '+91 98000 ' + Math.floor(10000 + Math.random() * 90000),
        branchId: createdBranches[v.branchIdx].id,
        avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${v.name.replace(/\s+/g, '')}`,
        createdAt: v.createdAt
      }
    });

    const volunteer = await prisma.volunteer.create({
      data: {
        userId: user.id,
        branchId: createdBranches[v.branchIdx].id,
        gender: v.gender,
        department: v.dept,
        collegeName: v.college,
        period: v.period,
        startDate: v.createdAt.toISOString().split('T')[0],
        skills: v.skills,
        availability: v.availability,
        targetHours: v.target,
        hoursLogged: v.hours,
        status: 'ACTIVE',
        backgroundCheckPassed: true,
        createdAt: v.createdAt
      }
    });

    createdVolunteers.push({ ...volunteer, user, branch: createdBranches[v.branchIdx] });

    // 4. Seed Volunteer Previous Centers Served History
    // First center (initial)
    await prisma.volunteerCenterHistory.create({
      data: {
        volunteerId: volunteer.id,
        branchId: createdBranches[v.branchIdx].id,
        startDate: v.createdAt.toISOString().split('T')[0],
        endDate: 'Present',
        department: v.dept,
        hoursServed: v.hours * 0.7,
        notes: `Active posting at ${createdBranches[v.branchIdx].name}`
      }
    });

    // For multi-center experience, add a previous center posting for some volunteers
    if (v.branchIdx === 0 && (v.name === 'Pooja Hegde' || v.name === 'Dr. Aarav Mehta')) {
      await prisma.volunteerCenterHistory.create({
        data: {
          volunteerId: volunteer.id,
          branchId: createdBranches[1].id, // Mysore Sunshine Home
          startDate: '2025-11-01',
          endDate: '2026-03-31',
          department: 'TEACHING',
          hoursServed: 28.0,
          notes: 'Completed 5-month child literacy outreach'
        }
      });
      await prisma.volunteerCenterHistory.create({
        data: {
          volunteerId: volunteer.id,
          branchId: createdBranches[2].id, // Mangalore Coastal Haven
          startDate: '2025-06-01',
          endDate: '2025-10-15',
          department: 'ARTS_CRAFTS',
          hoursServed: 18.5,
          notes: 'Conducted weekend art workshop'
        }
      });
    }
  }

  // 5. Seed Work Schedules & Timetables for HR (Past and Upcoming)
  const todayStr = new Date().toISOString().split('T')[0];
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const tomorrowStr = tomorrow.toISOString().split('T')[0];

  const dayAfterTomorrow = new Date();
  dayAfterTomorrow.setDate(dayAfterTomorrow.getDate() + 2);
  const dayAfterStr = dayAfterTomorrow.toISOString().split('T')[0];

  const scheduleConfigs = [
    {
      vIdx: 0, // Pooja Hegde
      bIdx: 0,
      date: todayStr,
      start: '10:00 AM',
      end: '02:00 PM',
      dept: 'TEACHING',
      desc: 'English comprehension & grammar tutorial for grade 4-6 children',
      hours: 4.0,
      status: 'IN_PROGRESS'
    },
    {
      vIdx: 1, // Vikram Seth
      bIdx: 0,
      date: todayStr,
      start: '02:30 PM',
      end: '06:30 PM',
      dept: 'ARTS_CRAFTS',
      desc: 'Clay sculpture & craft workshop for recreational hours',
      hours: 4.0,
      status: 'SCHEDULED'
    },
    {
      vIdx: 2, // Dr. Aarav Mehta
      bIdx: 0,
      date: tomorrowStr,
      start: '02:00 PM',
      end: '06:00 PM',
      dept: 'IT_TECH',
      desc: 'Basic computer typing and interactive math software training',
      hours: 4.0,
      status: 'SCHEDULED'
    },
    {
      vIdx: 3, // Sneha Roy
      bIdx: 2,
      date: tomorrowStr,
      start: '09:00 AM',
      end: '01:00 PM',
      dept: 'HEALTHCARE',
      desc: 'Height, weight and health record updates with pediatric nurse',
      hours: 4.0,
      status: 'SCHEDULED'
    },
    {
      vIdx: 4, // Rahul Joshi
      bIdx: 1,
      date: dayAfterStr,
      start: '04:00 PM',
      end: '06:30 PM',
      dept: 'SPORTS',
      desc: 'Football drills and evening fitness routine in playground',
      hours: 2.5,
      status: 'SCHEDULED'
    }
  ];

  for (const s of scheduleConfigs) {
    await prisma.schedule.create({
      data: {
        volunteerId: createdVolunteers[s.vIdx].id,
        branchId: createdBranches[s.bIdx].id,
        date: s.date,
        startTime: s.start,
        endTime: s.end,
        department: s.dept,
        taskDescription: s.desc,
        hoursPlanned: s.hours,
        status: s.status,
        assignedBy: 'Dr. Ramesh K. (Executive HR)'
      }
    });
  }

  // 6. Seed Detailed Attendance Records with Check-In, Check-Out, and Calculated Hours
  const pastAttendanceSeeds = [
    { vIdx: 0, bIdx: 0, date: todayStr, checkIn: '09:55 AM', checkOut: null, status: 'CHECKED_IN', hours: null },
    { vIdx: 1, bIdx: 0, date: '2026-11-20', checkIn: '10:05 AM', checkOut: '02:15 PM', status: 'COMPLETED', hours: 4.17 },
    { vIdx: 2, bIdx: 0, date: '2026-11-19', checkIn: '02:00 PM', checkOut: '06:00 PM', status: 'COMPLETED', hours: 4.0 },
    { vIdx: 3, bIdx: 2, date: '2026-11-18', checkIn: '09:15 AM', checkOut: '01:30 PM', status: 'COMPLETED', hours: 4.25 },
    { vIdx: 4, bIdx: 1, date: '2026-11-17', checkIn: '04:00 PM', checkOut: '06:30 PM', status: 'COMPLETED', hours: 2.5 }
  ];

  for (const pa of pastAttendanceSeeds) {
    const vol = createdVolunteers[pa.vIdx];
    await prisma.attendance.create({
      data: {
        userId: vol.userId,
        volunteerId: vol.id,
        branchId: createdBranches[pa.bIdx].id,
        date: pa.date,
        checkIn: pa.checkIn,
        checkOut: pa.checkOut,
        hoursCalculated: pa.hours,
        status: pa.status,
        latitude: createdBranches[pa.bIdx].latitude,
        longitude: createdBranches[pa.bIdx].longitude,
        verifiedByQr: true,
        isGeoValid: true,
        notes: 'QR Verified Check-in'
      }
    });
  }

  // 7. Seed Initial Audit Logs
  await prisma.auditLog.create({
    data: {
      userId: adminUser.id,
      userName: adminUser.name,
      userRole: adminUser.role,
      action: 'SYSTEM_UPGRADE',
      entity: 'VOLUNTEER_OPS',
      details: 'Initialized Volunteer Timetable & Operations Engine across 12 Orphanage Branches with 1-Year Retention Policy.'
    }
  });

  console.log('Seeding completed successfully!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

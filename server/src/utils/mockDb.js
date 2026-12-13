// Resilient mock DB fallback when Prisma engine binary download is blocked by local enterprise proxies / SSL certs

export const mockBranches = [
  { id: 'b1', code: 'BLR-01', name: 'Bangalore Central Hope Home', city: 'Bangalore', address: '42 MG Road, Indiranagar', latitude: 12.9716, longitude: 77.5946, phone: '+91 80 2520 1100', email: 'blr.hope@orphanage.org', capacity: 120, currentChildren: 98, staffCount: 8, volunteerCount: 4 },
  { id: 'b2', code: 'MYS-02', name: 'Mysore Sunshine Home', city: 'Mysore', address: '18 Jayalakshmipuram', latitude: 12.2958, longitude: 76.6394, phone: '+91 821 241 2200', email: 'mys.sun@orphanage.org', capacity: 80, currentChildren: 65, staffCount: 5, volunteerCount: 3 },
  { id: 'b3', code: 'MNG-03', name: 'Mangalore Coastal Haven', city: 'Mangalore', address: '9 Kadri Park Road', latitude: 12.9141, longitude: 74.8560, phone: '+91 824 221 3300', email: 'mng.haven@orphanage.org', capacity: 70, currentChildren: 58, staffCount: 4, volunteerCount: 2 },
  { id: 'b4', code: 'HBL-04', name: 'Hubli Horizon Shelter', city: 'Hubli', address: '55 Vidyanagar Main', latitude: 15.3647, longitude: 75.1240, phone: '+91 836 235 4400', email: 'hbl.horizon@orphanage.org', capacity: 60, currentChildren: 48, staffCount: 4, volunteerCount: 2 },
  { id: 'b5', code: 'BGM-05', name: 'Belgaum Unity Center', city: 'Belgaum', address: '12 Tilakwadi North', latitude: 15.8497, longitude: 74.4977, phone: '+91 831 240 5500', email: 'bgm.unity@orphanage.org', capacity: 65, currentChildren: 50, staffCount: 3, volunteerCount: 1 },
  { id: 'b6', code: 'DVG-06', name: 'Davanagere Peace Home', city: 'Davanagere', address: '88 MCC B Block', latitude: 14.4673, longitude: 75.9241, phone: '+91 8192 220 6600', email: 'dvg.peace@orphanage.org', capacity: 55, currentChildren: 42, staffCount: 3, volunteerCount: 1 },
  { id: 'b7', code: 'GLB-07', name: 'Gulbarga Oasis Home', city: 'Gulbarga', address: '31 Super Market Area', latitude: 17.3297, longitude: 76.8343, phone: '+91 8472 250 7700', email: 'glb.oasis@orphanage.org', capacity: 75, currentChildren: 62, staffCount: 4, volunteerCount: 2 },
  { id: 'b8', code: 'SMG-08', name: 'Shimoga Angels Shelter', city: 'Shimoga', address: '14 Gopala Extension', latitude: 13.9299, longitude: 75.5681, phone: '+91 8182 270 8800', email: 'smg.angels@orphanage.org', capacity: 50, currentChildren: 39, staffCount: 3, volunteerCount: 1 },
  { id: 'b9', code: 'TMK-09', name: 'Tumkur Lighthouse Home', city: 'Tumkur', address: '22 B H Road', latitude: 13.3379, longitude: 77.1173, phone: '+91 816 225 9900', email: 'tmk.light@orphanage.org', capacity: 60, currentChildren: 45, staffCount: 3, volunteerCount: 1 },
  { id: 'b10', code: 'HSN-10', name: 'Hassan Warmth Center', city: 'Hassan', address: '7 Sampige Road', latitude: 13.0068, longitude: 76.1004, phone: '+91 8172 230 1010', email: 'hsn.warmth@orphanage.org', capacity: 50, currentChildren: 36, staffCount: 3, volunteerCount: 1 },
  { id: 'b11', code: 'UDP-11', name: 'Udupi Joy Shelter', city: 'Udupi', address: '19 Manipal Main Road', latitude: 13.3409, longitude: 74.7421, phone: '+91 820 257 1111', email: 'udp.joy@orphanage.org', capacity: 55, currentChildren: 40, staffCount: 3, volunteerCount: 1 },
  { id: 'b12', code: 'BLY-12', name: 'Bellary Care Home', city: 'Bellary', address: '4 Cantonment Ring Road', latitude: 15.1394, longitude: 76.9214, phone: '+91 8392 260 1212', email: 'bly.care@orphanage.org', capacity: 65, currentChildren: 52, staffCount: 4, volunteerCount: 2 }
];

export const mockUsers = [
  {
    id: 'u1',
    email: 'admin@orphanage.org',
    name: 'Dr. Ramesh K. (Executive HR)',
    role: 'SUPER_ADMIN',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=250&q=80',
    branchId: 'b1',
    branch: mockBranches[0]
  },
  {
    id: 'u2',
    email: 'sunita.blr@orphanage.org',
    name: 'Sunita Rao',
    role: 'BRANCH_HR',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=SunitaRao',
    branchId: 'b1',
    branch: mockBranches[0],
    staff: { employeeCode: 'EMP-101', designation: 'Branch HR Manager', department: 'HR & Welfare' }
  },
  {
    id: 'u3',
    email: 'kiran.blr@orphanage.org',
    name: 'Kiran Kumar',
    role: 'STAFF',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=KiranKumar',
    branchId: 'b1',
    branch: mockBranches[0],
    staff: { employeeCode: 'EMP-102', designation: 'Senior Caregiver', department: 'Child Care' }
  },
  {
    id: 'u4',
    email: 'vikram.vol@gmail.com',
    name: 'Vikram Seth',
    role: 'VOLUNTEER',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=VikramSeth',
    branchId: 'b1',
    branch: mockBranches[0],
    volunteer: { skills: 'Teaching, Art & Craft', hoursLogged: 45 }
  },
  {
    id: 'u5',
    email: 'aarav.intern@iisc.ac.in',
    name: 'Aarav Mehta',
    role: 'INTERN',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=AaravMehta',
    branchId: 'b1',
    branch: mockBranches[0]
  }
];

export const mockAttendances = [
  {
    id: 'att1',
    userId: 'u3',
    user: mockUsers[2],
    branchId: 'b1',
    branch: mockBranches[0],
    date: new Date().toISOString().split('T')[0],
    checkIn: '09:05 AM',
    checkOut: '05:30 PM',
    status: 'PRESENT',
    verifiedByQr: true,
    isGeoValid: true
  },
  {
    id: 'att2',
    userId: 'u2',
    user: mockUsers[1],
    branchId: 'b1',
    branch: mockBranches[0],
    date: new Date().toISOString().split('T')[0],
    checkIn: '08:55 AM',
    checkOut: '05:15 PM',
    status: 'PRESENT',
    verifiedByQr: true,
    isGeoValid: true
  }
];

export const mockInternships = [
  {
    id: 'int1',
    userId: 'u5',
    user: mockUsers[4],
    university: 'IISc Bangalore',
    mentorName: 'Sunita Rao (Branch HR)',
    projectTitle: 'Digital Learning & Skill Development Portal for Children',
    startDate: '2026-06-01',
    endDate: '2026-08-30',
    status: 'COMPLETED',
    certificateIssued: true
  }
];

export const mockLeaves = [
  {
    id: 'l1',
    userId: 'u3',
    user: mockUsers[2],
    branchId: 'b1',
    branch: mockBranches[0],
    leaveType: 'CASUAL',
    startDate: '2026-08-20',
    endDate: '2026-08-22',
    reason: 'Family event in hometown',
    status: 'PENDING'
  }
];

export const mockAuditLogs = [
  {
    id: 'aud1',
    userName: 'Dr. Ramesh K.',
    userRole: 'SUPER_ADMIN',
    action: 'SYSTEM_INITIALIZATION',
    entity: 'DATABASE',
    details: 'Central HR System initialized with 12 Orphanage Branches.',
    createdAt: new Date()
  }
];

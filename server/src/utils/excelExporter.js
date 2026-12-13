import ExcelJS from 'exceljs';

export async function generateAttendanceExcelReport(attendanceRecords) {
  const workbook = new ExcelJS.Workbook();
  const worksheet = workbook.addWorksheet('Attendance Report');

  worksheet.columns = [
    { header: 'Date', key: 'date', width: 14 },
    { header: 'Employee Name', key: 'name', width: 25 },
    { header: 'Role', key: 'role', width: 15 },
    { header: 'Branch', key: 'branch', width: 28 },
    { header: 'Check In', key: 'checkIn', width: 15 },
    { header: 'Check Out', key: 'checkOut', width: 15 },
    { header: 'Status', key: 'status', width: 12 },
    { header: 'QR Verified', key: 'qrVerified', width: 14 },
    { header: 'Geo Validated', key: 'geoValid', width: 14 }
  ];

  // Header styling
  worksheet.getRow(1).font = { bold: true, color: { argb: 'FFFFFF' } };
  worksheet.getRow(1).fill = {
    type: 'pattern',
    pattern: 'solid',
    fgColor: { argb: '1E3A8A' }
  };

  attendanceRecords.forEach((rec) => {
    worksheet.addRow({
      date: rec.date,
      name: rec.user?.name || 'N/A',
      role: rec.user?.role || 'N/A',
      branch: rec.branch?.name || 'N/A',
      checkIn: rec.checkIn || '--',
      checkOut: rec.checkOut || '--',
      status: rec.status,
      qrVerified: rec.verifiedByQr ? 'YES' : 'NO',
      geoValid: rec.isGeoValid ? 'YES' : 'NO'
    });
  });

  return await workbook.xlsx.writeBuffer();
}

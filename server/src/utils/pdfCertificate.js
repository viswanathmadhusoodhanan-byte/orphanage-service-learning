import PDFDocument from 'pdfkit';

export function generateInternshipCertificate({ internName, university, projectTitle, startDate, endDate, branchName }) {
  const doc = new PDFDocument({ layout: 'landscape', size: 'A4', margin: 40 });

  // Border Frame
  doc.rect(20, 20, doc.page.width - 40, doc.page.height - 40)
     .lineWidth(3)
     .strokeColor('#1E3A8A')
     .stroke();

  doc.rect(26, 26, doc.page.width - 52, doc.page.height - 52)
     .lineWidth(1)
     .strokeColor('#3B82F6')
     .stroke();

  // Header
  doc.moveDown(2);
  doc.font('Helvetica-Bold')
     .fontSize(28)
     .fillColor('#1E3A8A')
     .text('ORPHANAGE CARE FOUNDATION', { align: 'center' });

  doc.font('Helvetica-Bold')
     .fontSize(14)
     .fillColor('#4B5563')
     .text(`CENTRAL HR MANAGEMENT - ${branchName.toUpperCase()}`, { align: 'center' });

  doc.moveDown(1.5);

  doc.font('Helvetica-Bold')
     .fontSize(24)
     .fillColor('#D97706')
     .text('CERTIFICATE OF INTERNSHIP COMPLETION', { align: 'center' });

  doc.moveDown(1);

  doc.font('Helvetica')
     .fontSize(14)
     .fillColor('#374151')
     .text('This is to proudly certify that', { align: 'center' });

  doc.moveDown(0.5);

  doc.font('Helvetica-Bold')
     .fontSize(22)
     .fillColor('#1E3A8A')
     .text(internName, { align: 'center' });

  doc.font('Helvetica-Oblique')
     .fontSize(13)
     .fillColor('#6B7280')
     .text(`from ${university}`, { align: 'center' });

  doc.moveDown(1);

  doc.font('Helvetica')
     .fontSize(12)
     .fillColor('#374151')
     .text(
       `has successfully completed their social impact internship project entitled:`,
       { align: 'center' }
     );

  doc.moveDown(0.3);

  doc.font('Helvetica-Bold')
     .fontSize(14)
     .fillColor('#059669')
     .text(`"${projectTitle}"`, { align: 'center' });

  doc.moveDown(0.5);

  doc.font('Helvetica')
     .fontSize(12)
     .fillColor('#374151')
     .text(
       `conducted at ${branchName} from ${startDate} to ${endDate}. Their performance and dedication towards child welfare were exemplary.`,
       { align: 'center', width: doc.page.width - 160 }
     );

  // Signatures
  doc.moveDown(3);

  const sigY = doc.y;
  doc.font('Helvetica-Bold').fontSize(11).fillColor('#1E3A8A');
  doc.text('_______________________', 100, sigY);
  doc.text('Dr. Ramesh K.', 100, sigY + 15);
  doc.font('Helvetica').fontSize(10).fillColor('#6B7280');
  doc.text('Executive HR Director', 100, sigY + 30);

  doc.font('Helvetica-Bold').fontSize(11).fillColor('#1E3A8A');
  doc.text('_______________________', doc.page.width - 240, sigY);
  doc.text('Branch Director', doc.page.width - 240, sigY + 15);
  doc.font('Helvetica').fontSize(10).fillColor('#6B7280');
  doc.text(branchName, doc.page.width - 240, sigY + 30);

  doc.end();

  return doc;
}

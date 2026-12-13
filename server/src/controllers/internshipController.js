import prisma from '../utils/prisma.js';
import { generateInternshipCertificate } from '../utils/pdfCertificate.js';
import { logAuditAction } from '../middleware/auditLogger.js';

export async function getInternships(req, res) {
  try {
    const internships = await prisma.internship.findMany({
      include: {
        user: { include: { branch: true } }
      },
      orderBy: { startDate: 'desc' }
    });
    return res.json({ internships });
  } catch (error) {
    return res.status(500).json({ error: 'Failed to fetch internships' });
  }
}

export async function downloadCertificate(req, res) {
  try {
    const { id } = req.params;
    const internship = await prisma.internship.findUnique({
      where: { id },
      include: { user: { include: { branch: true } } }
    });

    if (!internship) {
      return res.status(404).json({ error: 'Internship record not found' });
    }

    const doc = generateInternshipCertificate({
      internName: internship.user.name,
      university: internship.university,
      projectTitle: internship.projectTitle,
      startDate: internship.startDate,
      endDate: internship.endDate,
      branchName: internship.user.branch?.name || 'Central Orphanage'
    });

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename=Certificate_${internship.user.name.replace(/\s+/g, '_')}.pdf`);

    doc.pipe(res);

    logAuditAction({
      userId: req.user.id,
      userName: req.user.name,
      userRole: req.user.role,
      action: 'DOWNLOAD_CERTIFICATE',
      entity: 'INTERNSHIP',
      details: `Generated PDF certificate for intern: ${internship.user.name}`
    }).catch(e => console.error(e));
  } catch (error) {
    console.error('Certificate generation error:', error);
    return res.status(500).json({ error: 'Failed to generate PDF certificate' });
  }
}

export async function updateInternshipStatus(req, res) {
  try {
    const { id } = req.params;
    const { status, certificateIssued } = req.body;

    const updated = await prisma.internship.update({
      where: { id },
      data: {
        status: status || undefined,
        certificateIssued: certificateIssued !== undefined ? certificateIssued : undefined
      }
    });

    return res.json({ internship: updated });
  } catch (error) {
    return res.status(500).json({ error: 'Failed to update internship' });
  }
}

import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function testAllLogins() {
  console.log('=== TESTING LOGIN FOR SEEDED USERS ===');
  const testAccounts = [
    { email: 'admin@orphanage.org', pass: 'admin123', label: 'Super Admin' },
    { email: 'sunita.blr@orphanage.org', pass: 'password123', label: 'Bangalore HR' },
    { email: 'pooja.vol@gmail.com', pass: 'password123', label: 'Teaching Volunteer' },
    { email: 'vikram.vol@gmail.com', pass: 'password123', label: 'Arts Volunteer' }
  ];

  for (const acc of testAccounts) {
    const user = await prisma.user.findFirst({
      where: { email: { equals: acc.email } },
      include: {
        branch: true,
        volunteer: { include: { centerHistories: true } }
      }
    });

    if (!user) {
      console.log(`[FAIL] User not found: ${acc.email}`);
      continue;
    }

    const valid = await bcrypt.compare(acc.pass, user.password);
    console.log(`[${valid ? 'PASS' : 'FAIL'}] ${acc.label} (${acc.email}) -> Password valid: ${valid} | Role: ${user.role} | Center: ${user.branch?.name}`);
  }
}

testAllLogins()
  .catch(console.error)
  .finally(() => prisma.$disconnect());

import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function test() {
  console.log('--- Testing User Database & Passwords ---');
  const users = await prisma.user.findMany();
  console.log(`Total users in DB: ${users.length}`);

  for (const u of users) {
    const isPass123 = await bcrypt.compare('password123', u.password);
    const isAdmin123 = await bcrypt.compare('admin123', u.password);
    console.log(`User: ${u.email} | Role: ${u.role} | 'admin123': ${isAdmin123} | 'password123': ${isPass123}`);
  }
}

test()
  .catch(console.error)
  .finally(() => prisma.$disconnect());

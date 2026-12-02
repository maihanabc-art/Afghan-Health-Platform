import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  const hospital = await prisma.hospital.upsert({
    where: { id: '11111111-1111-4111-8111-111111111111' },
    update: {},
    create: {
      id: '11111111-1111-4111-8111-111111111111',
      name: 'Afghan Health Demo Hospital',
      province: 'Kabul',
      district: 'Kabul',
      address: 'Development demo facility',
    },
  });

  const passwordHash = await bcrypt.hash('ChangeMe123!', 12);
  const admin = await prisma.user.upsert({
    where: { email: 'admin@afghanhealth.local' },
    update: { passwordHash },
    create: {
      email: 'admin@afghanhealth.local',
      fullName: 'Development Platform Administrator',
      passwordHash,
    },
  });

  await prisma.hospitalUser.upsert({
    where: {
      hospitalId_userId_role: {
        hospitalId: hospital.id,
        userId: admin.id,
        role: 'PLATFORM_ADMIN',
      },
    },
    update: {},
    create: {
      hospitalId: hospital.id,
      userId: admin.id,
      role: 'PLATFORM_ADMIN',
    },
  });

  console.log('Seed complete. Development admin: admin@afghanhealth.local / ChangeMe123!');
}

main().finally(async () => prisma.$disconnect());

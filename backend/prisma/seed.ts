import { PrismaClient, RoleName } from '@prisma/client';
import * as bcrypt from 'bcrypt';
import { Prisma } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');

  // create roles
  await prisma.role.upsert({
    where: { name: 'USER' },
    update: {},
    create: { name: RoleName.USER },
  });
  await prisma.role.upsert({
    where: { name: 'ADMIN' },
    update: {},
    create: { name: RoleName.ADMIN },
  });
  await prisma.role.upsert({
    where: { name: 'MODERATOR' },
    update: {},
    create: { name: RoleName.MODERATOR },
  });

  // create admin
  const adminEmail = 'admin@esports.local';
  const adminPassword = 'AdminPass123'; // change in prod
  const adminHash = await bcrypt.hash(adminPassword, 12);

  let admin = await prisma.user.findUnique({ where: { email: adminEmail } });
  if (!admin) {
    admin = await prisma.user.create({
      data: {
        email: adminEmail,
        passwordHash: adminHash,
        name: 'Administrator',
      },
    });

    await prisma.userRole.create({
      data: {
        userId: admin.id,
        roleId: (await prisma.role.findUnique({ where: { name: 'ADMIN' } })).id,
      },
    });

    console.log(`Created admin: ${adminEmail} / ${adminPassword}`);
  }

  // demo user
  const demoEmail = 'player@esports.local';
  const demoPass = 'PlayerPass123';
  const demoHash = await bcrypt.hash(demoPass, 12);

  let demo = await prisma.user.findUnique({ where: { email: demoEmail } });
  if (!demo) {
    demo = await prisma.user.create({
      data: {
        email: demoEmail,
        passwordHash: demoHash,
        name: 'Demo Player',
        freefireUid: '1234567890',
      },
    });

    await prisma.wallet.create({
      data: {
        userId: demo.id,
        balance: BigInt(1250),
      },
    });

    await prisma.pointTransaction.create({
      data: {
        walletId: (await prisma.wallet.findUnique({ where: { userId: demo.id } })).id,
        type: 'CREDIT',
        amount: BigInt(1250),
        balanceAfter: BigInt(1250),
        referenceId: 'seed-init-0001',
        note: 'Initial demo credit',
      },
    });

    console.log(`Created demo user: ${demoEmail} / ${demoPass}`);
  }

  // diamond packages
  const packages = [
    { name: '25 Diamonds', diamonds: 25, pointsPrice: BigInt(250), discountPct: 0 },
    { name: '50 Diamonds', diamonds: 50, pointsPrice: BigInt(480), discountPct: 4 },
    { name: '100 Diamonds', diamonds: 100, pointsPrice: BigInt(900), discountPct: 10 },
    { name: '310 Diamonds', diamonds: 310, pointsPrice: BigInt(2700), discountPct: 15 },
  ];

  for (const p of packages) {
    await prisma.diamondPackage.upsert({ where: { name: p.name }, update: {}, create: p });
  }

  const demoUser = await prisma.user.findUnique({ where: { email: demoEmail } });
  if (demoUser) {
    const existingReq = await prisma.addPointRequest.findFirst({ where: { userId: demoUser.id, status: 'PENDING' } });
    if (!existingReq) {
      await prisma.addPointRequest.create({ data: { userId: demoUser.id, amountPaid: new Prisma.Decimal(10.0), pointsRequested: BigInt(1000), method: 'MANUAL_TRANSFER', referenceCode: 'DEMO_TXN_001', note: 'Demo pending add points', status: 'PENDING' } });
      console.log('Created demo pending add point request for demo user');
    }
  }

  console.log('Seeding complete.');
}

main().catch((e) => { console.error(e); process.exit(1); }).finally(async () => { await prisma.$disconnect(); });

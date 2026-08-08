import 'dotenv/config';
import { PrismaClient } from '../src/generated/prisma/client';
import { PrismaLibSql } from '@prisma/adapter-libsql';
import bcrypt from 'bcryptjs';

import path from 'path';
import { fileURLToPath } from 'url';
const __dirname = path.dirname(fileURLToPath(import.meta.url));

const url = process.env.TURSO_DATABASE_URL;
const authToken = process.env.TURSO_AUTH_TOKEN;
const adapter = url && authToken
  ? new PrismaLibSql({ url, authToken })
  : new PrismaLibSql({ url: `file:${path.resolve(__dirname, '..', 'dev.db')}` });
const prisma = new PrismaClient({ adapter });

async function main() {
  const hashedPassword = await bcrypt.hash('admin123', 10);

  await prisma.user.upsert({
    where: { email: 'admin@driveright.co.za' },
    update: {},
    create: {
      email: 'admin@driveright.co.za',
      name: 'Admin',
      password: hashedPassword,
      role: 'admin',
    },
  });

  await prisma.companySettings.upsert({
    where: { id: 'default' },
    update: {},
    create: {
      id: 'default',
      name: 'DriveRight Academy',
      address: '123 Main Road, Johannesburg, South Africa',
      phone: '+27 11 123 4567',
      email: 'info@driveright.co.za',
      website: 'www.driveright.co.za',
      description: 'Professional driving instruction for all license codes. Learn to drive with confidence.',
      primaryColor: '#4a5d23',
      facebook: 'https://facebook.com/driveright',
      instagram: 'https://instagram.com/driveright',
    },
  });

  const v1 = await prisma.vehicle.upsert({
    where: { id: 'v1' },
    update: {},
    create: {
      id: 'v1', name: 'Toyota Corolla 2024', type: 'sedan', transmission: 'manual',
      image: 'https://images.unsplash.com/photo-1621007947382-bb3c3994e3fb?w=400&h=250&fit=crop',
      plateNumber: 'GP 123 ABC', status: 'available', nextService: '2026-09-01',
    },
  });

  await prisma.vehicle.upsert({
    where: { id: 'v2' },
    update: {},
    create: {
      id: 'v2', name: 'VW Polo 2024', type: 'hatchback', transmission: 'automatic',
      image: 'https://images.unsplash.com/photo-1606611013016-969c19ba27a5?w=400&h=250&fit=crop',
      plateNumber: 'GP 456 DEF', status: 'available',
    },
  });

  await prisma.vehicle.upsert({
    where: { id: 'v3' },
    update: {},
    create: {
      id: 'v3', name: 'Toyota Hilux 2023', type: 'truck', transmission: 'manual',
      image: 'https://images.unsplash.com/photo-1559416523-140ddc3d238c?w=400&h=250&fit=crop',
      plateNumber: 'GP 789 GHI', status: 'in-use',
    },
  });

  await prisma.lessonPackage.upsert({
    where: { id: 'pkg1' },
    update: {},
    create: {
      id: 'pkg1', name: 'Code 08 Starter',
      description: 'Perfect for beginners. Learn the basics of driving with a light motor vehicle.',
      price: 3500, lessons: 10, duration: 60,
      image: 'https://images.unsplash.com/photo-1449965408869-ebd13bc9e5c8?w=400&h=250&fit=crop',
      vehicleType: 'sedan', transmission: 'manual',
      features: JSON.stringify(['10 x 60min lessons', 'Learner support', 'Test preparation', 'Pick-up & drop-off']),
    },
  });

  await prisma.lessonPackage.upsert({
    where: { id: 'pkg2' },
    update: {},
    create: {
      id: 'pkg2', name: 'Code 08 Auto',
      description: 'Learn to drive automatic transmission. Ideal for city driving.',
      price: 4000, lessons: 10, duration: 60,
      image: 'https://images.unsplash.com/photo-1580273916550-e323be2ae537?w=400&h=250&fit=crop',
      vehicleType: 'hatchback', transmission: 'automatic',
      features: JSON.stringify(['10 x 60min lessons', 'Automatic vehicle', 'Test preparation', 'Pick-up & drop-off']),
      popular: true,
    },
  });

  await prisma.lessonPackage.upsert({
    where: { id: 'pkg3' },
    update: {},
    create: {
      id: 'pkg3', name: 'Code 10 Heavy',
      description: 'Get your Code 10 license for trucks and heavy vehicles.',
      price: 8500, lessons: 15, duration: 90,
      image: 'https://images.unsplash.com/photo-1558618666-fcd25c85f82e?w=400&h=250&fit=crop',
      vehicleType: 'truck', transmission: 'manual',
      features: JSON.stringify(['15 x 90min lessons', 'Truck training', 'Yard & road', 'Test preparation', 'Pick-up & drop-off']),
    },
  });

  await prisma.lessonPackage.upsert({
    where: { id: 'pkg4' },
    update: {},
    create: {
      id: 'pkg4', name: 'Refresher Course',
      description: 'Brush up your driving skills with a quick refresher course.',
      price: 1500, lessons: 5, duration: 60,
      image: 'https://images.unsplash.com/photo-1549317661-bd32c8ce0571?w=400&h=250&fit=crop',
      vehicleType: 'sedan', transmission: 'manual',
      features: JSON.stringify(['5 x 60min lessons', 'Confidence building', 'Specific skills focus']),
    },
  });

  await prisma.instructor.upsert({
    where: { id: 'i1' },
    update: {},
    create: {
      id: 'i1', name: 'Thabo Molefe', phone: '+27 82 111 2222',
      email: 'thabo@driveright.co.za', licenseNumber: 'DI-2024-001',
      specializations: JSON.stringify(['Code 08', 'Code 10']),
      rating: 4.8, totalLessons: 342,
      availability: JSON.stringify({
        monday: [{ start: '07:00', end: '17:00' }],
        tuesday: [{ start: '07:00', end: '17:00' }],
        wednesday: [{ start: '07:00', end: '17:00' }],
        thursday: [{ start: '07:00', end: '17:00' }],
        friday: [{ start: '07:00', end: '15:00' }],
      }),
      assignedVehicles: JSON.stringify(['v1', 'v3']),
      status: 'active',
    },
  });

  await prisma.instructor.upsert({
    where: { id: 'i2' },
    update: {},
    create: {
      id: 'i2', name: 'Naledi Dlamini', phone: '+27 83 333 4444',
      email: 'naledi@driveright.co.za', licenseNumber: 'DI-2024-002',
      specializations: JSON.stringify(['Code 08 Auto', 'Refresher']),
      rating: 4.9, totalLessons: 218,
      availability: JSON.stringify({
        monday: [{ start: '08:00', end: '16:00' }],
        tuesday: [{ start: '08:00', end: '16:00' }],
        wednesday: [{ start: '08:00', end: '16:00' }],
        thursday: [{ start: '08:00', end: '16:00' }],
        friday: [{ start: '08:00', end: '14:00' }],
        saturday: [{ start: '08:00', end: '12:00' }],
      }),
      assignedVehicles: JSON.stringify(['v2']),
      status: 'active',
    },
  });

  await prisma.referralAgent.upsert({
    where: { code: 'LERATO10' },
    update: {},
    create: {
      name: 'Lerato Khumalo', phone: '+27 79 100 2000', email: 'lerato@email.com',
      code: 'LERATO10', commissionRate: 10, totalReferrals: 0, status: 'active',
    },
  });

  await prisma.referralAgent.upsert({
    where: { code: 'BONGANI15' },
    update: {},
    create: {
      name: 'Bongani Mthembu', phone: '+27 60 300 4000', email: 'bongani@email.com',
      code: 'BONGANI15', commissionRate: 15, totalReferrals: 0, status: 'active',
    },
  });

  console.log('Seed complete: admin user (admin@driveright.co.za / admin123), demo data created.');
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(() => prisma.$disconnect());

import { prisma } from '@/lib/db';
import { NextRequest, NextResponse } from 'next/server';

export async function GET() {
  const vehicles = await prisma.vehicle.findMany({ orderBy: { createdAt: 'desc' } });
  return NextResponse.json(vehicles);
}

export async function POST(req: NextRequest) {
  const data = await req.json();
  const vehicle = await prisma.vehicle.create({ data });
  return NextResponse.json(vehicle);
}

export async function PUT(req: NextRequest) {
  const { id, ...data } = await req.json();
  const vehicle = await prisma.vehicle.update({ where: { id }, data });
  return NextResponse.json(vehicle);
}

export async function DELETE(req: NextRequest) {
  const { id } = await req.json();
  await prisma.vehicle.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}

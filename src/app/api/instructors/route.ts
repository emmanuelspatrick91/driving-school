import { prisma } from '@/lib/db';
import { NextRequest, NextResponse } from 'next/server';

function parseInstructor(i: Record<string, unknown>) {
  return { ...i, specializations: JSON.parse(i.specializations as string), availability: JSON.parse(i.availability as string), assignedVehicles: JSON.parse(i.assignedVehicles as string) };
}

export async function GET() {
  const instructors = await prisma.instructor.findMany({ orderBy: { createdAt: 'desc' } });
  return NextResponse.json(instructors.map(parseInstructor));
}

export async function POST(req: NextRequest) {
  const data = await req.json();
  data.specializations = JSON.stringify(data.specializations || []);
  data.availability = JSON.stringify(data.availability || {});
  data.assignedVehicles = JSON.stringify(data.assignedVehicles || []);
  const instructor = await prisma.instructor.create({ data });
  return NextResponse.json(parseInstructor(instructor as unknown as Record<string, unknown>));
}

export async function PUT(req: NextRequest) {
  const { id, ...data } = await req.json();
  if (data.specializations) data.specializations = JSON.stringify(data.specializations);
  if (data.availability) data.availability = JSON.stringify(data.availability);
  if (data.assignedVehicles) data.assignedVehicles = JSON.stringify(data.assignedVehicles);
  delete data.createdAt;
  delete data.updatedAt;
  delete data.bookings;
  const instructor = await prisma.instructor.update({ where: { id }, data });
  return NextResponse.json(parseInstructor(instructor as unknown as Record<string, unknown>));
}

export async function DELETE(req: NextRequest) {
  const { id } = await req.json();
  await prisma.instructor.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}

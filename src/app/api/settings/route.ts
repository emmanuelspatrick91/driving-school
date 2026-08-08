import { prisma } from '@/lib/db';
import { NextRequest, NextResponse } from 'next/server';

export async function GET() {
  let settings = await prisma.companySettings.findUnique({ where: { id: 'default' } });
  if (!settings) {
    settings = await prisma.companySettings.create({ data: { id: 'default' } });
  }
  return NextResponse.json(settings);
}

export async function PUT(req: NextRequest) {
  const data = await req.json();
  delete data.id;
  const settings = await prisma.companySettings.update({
    where: { id: 'default' },
    data,
  });
  return NextResponse.json(settings);
}

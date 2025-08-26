import { NextRequest, NextResponse } from 'next/server';

const legalHolds: Record<string, boolean> = {};

export async function GET(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  return NextResponse.json({ onHold: legalHolds[params.id] ?? false });
}

export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const { onHold } = await req.json();
  legalHolds[params.id] = onHold;
  return NextResponse.json({ onHold });
}

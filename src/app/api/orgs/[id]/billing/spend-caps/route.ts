import { NextRequest, NextResponse } from 'next/server';

interface SpendCap {
  limit: number;
  currency: string;
}

const caps: Record<string, SpendCap> = {};

export async function GET(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  return NextResponse.json(caps[params.id] ?? {});
}

export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const cap = await req.json();
  caps[params.id] = cap;
  return NextResponse.json(cap);
}

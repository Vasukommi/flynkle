import { NextRequest, NextResponse } from 'next/server';

// In-memory policy store for demo purposes
const policies: Record<string, number> = {};

export async function GET(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  const days = policies[params.id] ?? 0;
  return NextResponse.json({ retentionDays: days });
}

export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const { retentionDays } = await req.json();
  policies[params.id] = retentionDays;
  return NextResponse.json({ retentionDays });
}

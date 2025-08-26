import { NextRequest, NextResponse } from 'next/server';

interface UsageSnapshot {
  projectId: string;
  units: number;
  region: string;
}

const usage: Record<string, UsageSnapshot[]> = {};

export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  const by = req.nextUrl.searchParams.get('by');
  const snapshots = usage[params.id] ?? [];
  if (by === 'project') {
    return NextResponse.json({ usage: snapshots });
  }
  // Aggregate by org
  const total = snapshots.reduce((acc, s) => acc + s.units, 0);
  return NextResponse.json({ usage: total });
}

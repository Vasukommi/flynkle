import { NextRequest, NextResponse } from 'next/server';

interface Invoice {
  id: string;
  amount: number;
  currency: string;
}

const invoices: Record<string, Invoice[]> = {};

export async function GET(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  return NextResponse.json({ invoices: invoices[params.id] ?? [] });
}

export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const invoice = await req.json();
  invoices[params.id] = [...(invoices[params.id] ?? []), invoice];
  return NextResponse.json({ invoice });
}

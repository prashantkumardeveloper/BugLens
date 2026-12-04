import { NextResponse } from 'next/server';
import { getHealthStatus } from '@/config/env';

export async function GET() {
  return NextResponse.json(getHealthStatus(), { status: 200 });
}

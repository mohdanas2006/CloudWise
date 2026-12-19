import { NextResponse } from 'next/server';
import { getVariantMetadata } from '@/config/personalVariant';
import { getRateCardMetadata } from '@/config/rateCard';
import { isDatabaseConfigured } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET() {
  return NextResponse.json(
    {
      status: 'ok',
      service: 'CloudWise',
      version: '1.0.0',
      databaseConfigured: isDatabaseConfigured(),
      variant: getVariantMetadata(),
      rateCard: getRateCardMetadata(),
      timestamp: new Date().toISOString(),
    },
    { status: 200 }
  );
}

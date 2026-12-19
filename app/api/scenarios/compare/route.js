import { NextResponse } from 'next/server';
import { scenariosRepo } from '@/lib/scenariosRepo';
import { compareTwoScenarios } from '@/lib/comparison';
import { isValidUuid } from '@/lib/validation';
import { DatabaseNotConfiguredError } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const leftId = searchParams.get('left');
  const rightId = searchParams.get('right');

  if (!leftId || !rightId) {
    return NextResponse.json(
      { error: 'Both "left" and "right" scenario UUID query parameters are required.' },
      { status: 400 }
    );
  }
  if (!isValidUuid(leftId) || !isValidUuid(rightId)) {
    return NextResponse.json(
      { error: 'Both "left" and "right" must be valid UUIDs.' },
      { status: 400 }
    );
  }

  try {
    const [left, right] = await Promise.all([
      scenariosRepo.getScenarioById(leftId),
      scenariosRepo.getScenarioById(rightId),
    ]);

    if (!left || !right) {
      return NextResponse.json(
        {
          error: 'One or both saved scenarios could not be found.',
          missing: [
            !left ? leftId : null,
            !right ? rightId : null,
          ].filter(Boolean),
        },
        { status: 404 }
      );
    }

    const comparison = compareTwoScenarios(left, right);
    return NextResponse.json(comparison, { status: 200 });
  } catch (err) {
    if (err instanceof DatabaseNotConfiguredError) {
      return NextResponse.json(
        { error: err.message, code: 'DATABASE_NOT_CONFIGURED' },
        { status: 503 }
      );
    }
    console.error('GET /api/scenarios/compare error:', err);
    return NextResponse.json(
      { error: 'Failed to compare saved scenarios.' },
      { status: 500 }
    );
  }
}

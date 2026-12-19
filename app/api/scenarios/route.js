import { NextResponse } from 'next/server';
import { validateWorkloadInput } from '@/lib/validation';
import { scenariosRepo } from '@/lib/scenariosRepo';
import { DatabaseNotConfiguredError } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const scenarios = await scenariosRepo.listScenarios();
    return NextResponse.json({ scenarios, count: scenarios.length }, { status: 200 });
  } catch (err) {
    if (err instanceof DatabaseNotConfiguredError) {
      return NextResponse.json(
        { error: err.message, code: 'DATABASE_NOT_CONFIGURED' },
        { status: 503 }
      );
    }
    console.error('GET /api/scenarios error:', err);
    return NextResponse.json(
      { error: 'Failed to load saved scenarios from PostgreSQL.' },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: 'Invalid JSON request body.' },
      { status: 400 }
    );
  }

  const validated = validateWorkloadInput(body);
  if (!validated.valid) {
    return NextResponse.json(
      {
        error: 'Validation failed for saving scenario.',
        details: validated.errors,
      },
      { status: 400 }
    );
  }

  try {
    const saved = await scenariosRepo.createScenario(validated.data);
    return NextResponse.json(saved, { status: 201 });
  } catch (err) {
    if (err instanceof DatabaseNotConfiguredError) {
      return NextResponse.json(
        { error: err.message, code: 'DATABASE_NOT_CONFIGURED' },
        { status: 503 }
      );
    }
    console.error('POST /api/scenarios error:', err);
    return NextResponse.json(
      { error: 'Failed to save scenario to PostgreSQL.' },
      { status: 500 }
    );
  }
}

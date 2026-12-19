import { NextResponse } from 'next/server';
import { scenariosRepo } from '@/lib/scenariosRepo';
import { isValidUuid } from '@/lib/validation';
import { DatabaseNotConfiguredError } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET(_request, { params }) {
  const { id } = await params;

  if (!isValidUuid(id)) {
    return NextResponse.json(
      { error: 'Invalid scenario ID format (expected UUID).' },
      { status: 400 }
    );
  }

  try {
    const scenario = await scenariosRepo.getScenarioById(id);
    if (!scenario) {
      return NextResponse.json({ error: 'Scenario not found.' }, { status: 404 });
    }
    return NextResponse.json(scenario, { status: 200 });
  } catch (err) {
    if (err instanceof DatabaseNotConfiguredError) {
      return NextResponse.json(
        { error: err.message, code: 'DATABASE_NOT_CONFIGURED' },
        { status: 503 }
      );
    }
    console.error('GET /api/scenarios/[id] error:', err);
    return NextResponse.json(
      { error: 'Failed to load scenario from PostgreSQL.' },
      { status: 500 }
    );
  }
}

export async function DELETE(_request, { params }) {
  const { id } = await params;

  if (!isValidUuid(id)) {
    return NextResponse.json(
      { error: 'Invalid scenario ID format (expected UUID).' },
      { status: 400 }
    );
  }

  try {
    const deleted = await scenariosRepo.deleteScenarioById(id);
    if (!deleted) {
      return NextResponse.json({ error: 'Scenario not found.' }, { status: 404 });
    }
    return NextResponse.json({ deleted: true, id }, { status: 200 });
  } catch (err) {
    if (err instanceof DatabaseNotConfiguredError) {
      return NextResponse.json(
        { error: err.message, code: 'DATABASE_NOT_CONFIGURED' },
        { status: 503 }
      );
    }
    console.error('DELETE /api/scenarios/[id] error:', err);
    return NextResponse.json(
      { error: 'Failed to delete scenario from PostgreSQL.' },
      { status: 500 }
    );
  }
}

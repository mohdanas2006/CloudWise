import { NextResponse } from 'next/server';
import { validateWorkloadInput } from '@/lib/validation';
import { estimateWorkloadCosts } from '@/lib/pricing';
import { PERSONAL_VARIANT } from '@/config/personalVariant';

export async function GET() {
  const result = estimateWorkloadCosts(PERSONAL_VARIANT.defaultWorkload);
  return NextResponse.json(result, { status: 200 });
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
        error: 'Validation failed for 5-option cost comparison.',
        details: validated.errors,
      },
      { status: 400 }
    );
  }

  const result = estimateWorkloadCosts(validated.data);
  return NextResponse.json(result, { status: 200 });
}

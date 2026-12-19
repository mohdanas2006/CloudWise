import { NextResponse } from 'next/server';
import { validateWorkloadInput } from '@/lib/validation';
import { estimateWorkloadCosts } from '@/lib/pricing';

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
        error: 'Validation failed for cost calculation.',
        details: validated.errors,
      },
      { status: 400 }
    );
  }

  const estimate = estimateWorkloadCosts(validated.data);
  return NextResponse.json(estimate, { status: 200 });
}

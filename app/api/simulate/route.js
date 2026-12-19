import { NextResponse } from 'next/server';
import { validateWorkloadInput } from '@/lib/validation';
import { simulateAutoScaling } from '@/lib/autoscaling';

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
        error: 'Validation failed for auto-scaling simulation.',
        details: validated.errors,
      },
      { status: 400 }
    );
  }

  const result = simulateAutoScaling({
    hourlyRps: validated.data.hourlyRps,
    platform: validated.data.platform,
    instanceType: validated.data.instanceType,
    initialInstances: validated.data.initialInstances,
    hoursPerMonth: validated.data.hoursPerMonth,
  });

  return NextResponse.json(result, { status: 200 });
}

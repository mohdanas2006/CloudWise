import { NextResponse } from 'next/server';
import { validateWorkloadInput } from '@/lib/validation';
import { estimateWorkloadCosts } from '@/lib/pricing';

/**
 * POST /api/estimate
 * Accepts workload JSON and returns the complete 5-option cost breakdown
 * (On-Demand IaaS, Reserved IaaS, PaaS, SaaS, On-Premise) plus 24-hour
 * auto-scaling simulation metrics (waste %, savings, SLA breach hours).
 */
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
        error: 'Validation failed for workload estimate.',
        details: validated.errors,
      },
      { status: 400 }
    );
  }

  const estimate = estimateWorkloadCosts(validated.data);
  return NextResponse.json(estimate, { status: 200 });
}

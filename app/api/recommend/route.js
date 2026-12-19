import { NextResponse } from 'next/server';
import {
  validateServiceRecommendationInput,
  validateDeploymentRecommendationInput,
} from '@/lib/validation';
import { recommendServiceModel } from '@/lib/recommendation';
import { recommendDeploymentModel } from '@/lib/deployment';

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

  const mode = body?.mode || (body?.securityRequirement || body?.organizationType ? 'deployment' : 'service');

  if (mode === 'deployment') {
    const validated = validateDeploymentRecommendationInput(body);
    if (!validated.valid) {
      return NextResponse.json(
        {
          error: 'Validation failed for deployment model recommendation.',
          details: validated.errors,
        },
        { status: 400 }
      );
    }

    const result = recommendDeploymentModel(validated.data);
    return NextResponse.json(result, { status: 200 });
  }

  if (mode === 'service') {
    const validated = validateServiceRecommendationInput(body);
    if (!validated.valid) {
      return NextResponse.json(
        {
          error: 'Validation failed for service model recommendation.',
          details: validated.errors,
        },
        { status: 400 }
      );
    }

    const result = recommendServiceModel(validated.data);
    return NextResponse.json(result, { status: 200 });
  }

  return NextResponse.json(
    { error: `Invalid mode "${mode}". Allowed values: "service", "deployment".` },
    { status: 400 }
  );
}

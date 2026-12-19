import { SYSTEM_PARAMETERS, getVariantMetadata } from '../config/personalVariant.js';
import { RATE_CARD } from '../config/rateCard.js';

function round2(value) {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

/**
 * Official Cloud Hackathon 2026 formula:
 *   instancesNeeded = max(1, ceil(rps / (instanceCapacity × 0.70)))
 */
export function computeInstancesNeeded(rps, instanceCapacityRps, targetUtilisation = SYSTEM_PARAMETERS.targetUtilisation) {
  if (!Number.isFinite(rps) || rps < 0) {
    throw new Error('rps must be a non-negative finite number.');
  }
  if (!Number.isFinite(instanceCapacityRps) || instanceCapacityRps <= 0) {
    throw new Error('instanceCapacityRps must be a positive finite number.');
  }
  const safeCapacity = instanceCapacityRps * targetUtilisation;
  // Guard against IEEE-754 floating-point drift on exact multiples (e.g. 210 / (300 * 0.7))
  return Math.max(SYSTEM_PARAMETERS.minInstances, Math.ceil(rps / safeCapacity - 1e-9));
}

/**
 * Deterministic 24-Hour Auto-Scaling Simulator (Official ABES Rules).
 *
 * Exact rules:
 * - Target utilisation: 70% per instance.
 * - Minimum instances: 1 at every hour.
 * - Scale-up delay: 1 hour (a newly added instance serves traffic ONLY from the next hour).
 * - PaaS scales one instance at a time (delta in {-1, 0, +1} per hour).
 * - IaaS scales to match demand (with the 1-hour scale-up delay).
 *
 * Simulation only — does NOT provision real cloud VMs.
 */
export function simulateAutoScaling({
  hourlyRps,
  platform = 'iaas',
  instanceType = 'iaas-medium',
  initialInstances = SYSTEM_PARAMETERS.minInstances,
  hoursPerMonth = SYSTEM_PARAMETERS.hoursPerMonth,
}) {
  const isPaas = platform === 'paas';
  const spec = isPaas ? RATE_CARD.paas : RATE_CARD.iaasTiers[instanceType];
  if (!spec) {
    throw new Error(`Unknown compute spec for platform="${platform}", instanceType="${instanceType}".`);
  }

  const capacityRps = spec.capacityRps;
  const hourlyRate = spec.hourlyRate;
  const targetUtilisation = SYSTEM_PARAMETERS.targetUtilisation;
  const minInstances = SYSTEM_PARAMETERS.minInstances;
  const scaleUpDelayHours = SYSTEM_PARAMETERS.scaleUpDelayHours;
  const safeCapacityPerInstance = round2(capacityRps * targetUtilisation);

  const neededByHour = hourlyRps.map((rps) =>
    computeInstancesNeeded(rps, capacityRps, targetUtilisation)
  );
  const peakRps = Math.max(...hourlyRps);
  const fixedPeakInstances = Math.max(...neededByHour);

  let activeInstances = Math.max(minInstances, initialInstances);
  // Queue of pending scale-up deliveries indexed by activation hour
  const incomingAtHour = new Array(25).fill(0);

  const timeline = [];
  const slaBreaches = [];
  const events = [];

  for (let hour = 0; hour < 24; hour++) {
    const time = `${String(hour).padStart(2, '0')}:00`;
    const rps = hourlyRps[hour];
    const needed = neededByHour[hour];

    // Activate any instances that finished their 1-hour boot delay
    const activatedNow = incomingAtHour[hour];
    if (activatedNow > 0) {
      activeInstances += activatedNow;
    }

    const activeRawCapacity = activeInstances * capacityRps;
    const activeSafeCapacity = round2(activeInstances * safeCapacityPerInstance);
    const utilisationPercent =
      activeRawCapacity > 0 ? round2((rps / activeRawCapacity) * 100) : 0;

    // Check SLA breach: active serving capacity cannot cover traffic at 70% target utilisation
    const slaBreach = activeInstances < needed;
    const shortfallRps = slaBreach ? round2(rps - activeSafeCapacity) : 0;
    const overProvisionedInstances = Math.max(0, activeInstances - needed);

    // Determine scaling decision for the next hour (hour + 1)
    let orderedScaleUp = 0;
    let scaledDownBy = 0;
    let action = 'STEADY';
    let reason = `Serving ${rps} req/s with ${activeInstances} active instance(s) (safe cap ${activeSafeCapacity} req/s, ${utilisationPercent}% raw util).`;

    if (needed > activeInstances) {
      // Scale-up required — newly added instance(s) serve traffic ONLY from next hour!
      const alreadyPending = incomingAtHour[hour + 1];
      const deficit = needed - (activeInstances + alreadyPending);
      if (deficit > 0) {
        orderedScaleUp = isPaas ? Math.min(RATE_CARD.paas.maxScaleStepPerHour, deficit) : deficit;
        incomingAtHour[hour + scaleUpDelayHours] += orderedScaleUp;
      }

      if (slaBreach) {
        action = orderedScaleUp > 0 ? 'SCALE_UP_AND_SLA_BREACH' : 'SLA_BREACH';
        const paasNote = isPaas ? ' (PaaS scales +1/hr)' : '';
        reason = `SLA BREACH: ${rps} req/s needs ${needed} instance(s), but only ${activeInstances} active (safe cap ${activeSafeCapacity} req/s, shortfall ${shortfallRps} req/s). ${
          orderedScaleUp > 0
            ? `Added +${orderedScaleUp} instance(s)${paasNote}; ready at ${String((hour + 1) % 24).padStart(2, '0')}:00 due to 1-hour scale-up delay.`
            : 'Waiting for pending capacity.'
        }`;
      }
    } else if (needed < activeInstances) {
      // Scale down excess instances safely (never below minimum 1)
      const desiredDown = activeInstances - needed;
      scaledDownBy = isPaas ? Math.min(RATE_CARD.paas.maxScaleStepPerHour, desiredDown) : desiredDown;
      const nextActive = Math.max(minInstances, activeInstances - scaledDownBy);
      scaledDownBy = activeInstances - nextActive;
      if (scaledDownBy > 0) {
        action = 'SCALE_DOWN';
        reason = `Demand dropped to ${rps} req/s (needs ${needed}). Scaling down from ${activeInstances} to ${nextActive} instance(s) next hour (${isPaas ? 'PaaS −1/hr' : 'IaaS right-sizing'}).`;
      }
    }

    if (activatedNow > 0 && action === 'STEADY') {
      reason = `+${activatedNow} instance(s) came online after 1-hour boot delay. Now serving ${rps} req/s with ${activeInstances} active instance(s).`;
    }

    const hourlyCost = round2(activeInstances * hourlyRate);
    const fixedPeakHourlyCost = round2(fixedPeakInstances * hourlyRate);

    const row = {
      hour,
      time,
      rps,
      instancesNeeded: needed,
      activeInstances,
      instances: activeInstances, // alias for chart readability
      activatedNow,
      bootingInstances: orderedScaleUp,
      fixedPeakInstances,
      overProvisionedInstances,
      safeCapacityRps: activeSafeCapacity,
      rawCapacityRps: activeRawCapacity,
      utilisationPercent,
      targetUtilisationPercent: SYSTEM_PARAMETERS.targetUtilisationPercent,
      slaBreach,
      shortfallRps,
      hourlyCost,
      fixedPeakHourlyCost,
      action,
      reason,
    };

    timeline.push(row);

    if (slaBreach) {
      slaBreaches.push({
        hour,
        time,
        rps,
        instancesNeeded: needed,
        activeInstances,
        safeCapacityRps: activeSafeCapacity,
        shortfallRps,
        orderedScaleUp,
        reason,
      });
    }

    if (action !== 'STEADY' || activatedNow > 0) {
      events.push({
        id: `evt-${String(hour).padStart(2, '0')}`,
        hour,
        time,
        action,
        rps,
        activeInstances,
        instancesNeeded: needed,
        orderedScaleUp,
        scaledDownBy,
        activatedNow,
        slaBreach,
        reason,
      });
    }

    // Apply scale-down for the next hour cleanly
    if (scaledDownBy > 0) {
      activeInstances = Math.max(minInstances, activeInstances - scaledDownBy);
    }
  }

  const totalScaledInstanceHours24h = timeline.reduce((s, r) => s + r.activeInstances, 0);
  const totalNeededInstanceHours24h = timeline.reduce((s, r) => s + r.instancesNeeded, 0);
  const fixedPeakInstanceHours24h = fixedPeakInstances * 24;
  const totalOverProvisionedHours = Math.max(0, fixedPeakInstanceHours24h - totalNeededInstanceHours24h);
  const overProvisionedVsScaled = Math.max(0, totalScaledInstanceHours24h - totalNeededInstanceHours24h);

  const monthFactor = hoursPerMonth / 24;
  const scaledDailyCost = round2(totalScaledInstanceHours24h * hourlyRate);
  const fixedPeakDailyCost = round2(fixedPeakInstanceHours24h * hourlyRate);
  const moneySavedDaily = round2(fixedPeakDailyCost - scaledDailyCost);

  const scaledMonthlyCost = round2(scaledDailyCost * monthFactor);
  const fixedPeakMonthlyCost = round2(fixedPeakDailyCost * monthFactor);
  const moneySavedMonthly = round2(fixedPeakMonthlyCost - scaledMonthlyCost);

  // Over-provisioning waste % of fixed peak provisioning relative to true demand
  const fixedPeakWastePercent =
    fixedPeakInstanceHours24h > 0
      ? round2((totalOverProvisionedHours / fixedPeakInstanceHours24h) * 100)
      : 0;

  // Residual waste % of auto-scaled fleet relative to true demand
  const scaledWastePercent =
    totalScaledInstanceHours24h > 0
      ? round2((overProvisionedVsScaled / totalScaledInstanceHours24h) * 100)
      : 0;

  // % cost reduction achieved by auto-scaling vs fixed peak provisioning
  const scalingSavingsPercent =
    fixedPeakInstanceHours24h > 0
      ? round2(((fixedPeakInstanceHours24h - totalScaledInstanceHours24h) / fixedPeakInstanceHours24h) * 100)
      : 0;

  return {
    simulationOnly: true,
    deterministic: true,
    isOfficialData: true,
    variant: getVariantMetadata(),
    platform,
    spec: {
      id: spec.id,
      name: spec.name,
      hourlyRate,
      capacityRps,
      safeCapacityRps: safeCapacityPerInstance,
      scalesOneAtATime: isPaas,
    },
    policy: {
      targetUtilisation: SYSTEM_PARAMETERS.targetUtilisation,
      targetUtilisationPercent: SYSTEM_PARAMETERS.targetUtilisationPercent,
      minInstances: SYSTEM_PARAMETERS.minInstances,
      scaleUpDelayHours: SYSTEM_PARAMETERS.scaleUpDelayHours,
      initialInstances: Math.max(minInstances, initialInstances),
      hoursPerMonth,
      formula: 'instancesNeeded = max(1, ceil(rps / (instanceCapacity × 0.70)))',
    },
    summary: {
      peakRps,
      avgRps: round2(hourlyRps.reduce((a, b) => a + b, 0) / 24),
      fixedPeakInstances,
      peakActiveInstances: Math.max(...timeline.map((r) => r.activeInstances)),
      minActiveInstances: Math.min(...timeline.map((r) => r.activeInstances)),
      finalInstances: timeline[timeline.length - 1].activeInstances,
      avgActiveInstances: round2(totalScaledInstanceHours24h / 24),
      totalScaledInstanceHours24h,
      totalNeededInstanceHours24h,
      fixedPeakInstanceHours24h,
      overProvisioningWastePercent: fixedPeakWastePercent,
      scaledResidualWastePercent: scaledWastePercent,
      scalingSavingsPercent,
      scaledDailyCost,
      fixedPeakDailyCost,
      moneySavedDaily,
      scaledMonthlyCost,
      fixedPeakMonthlyCost,
      moneySavedMonthly,
      slaBreachHoursCount: slaBreaches.length,
      currencySymbol: RATE_CARD.currencySymbol,
      currency: RATE_CARD.currency,
    },
    timeline,
    slaBreaches,
    events,
  };
}

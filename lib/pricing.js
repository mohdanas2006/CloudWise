import { RATE_CARD, getRateCardMetadata } from '../config/rateCard.js';
import { SYSTEM_PARAMETERS, getVariantMetadata } from '../config/personalVariant.js';
import { simulateAutoScaling, computeInstancesNeeded } from './autoscaling.js';

function round2(value) {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

/**
 * Official Cloud Hackathon 2026 — 5-Option Cloud Cost Estimation Engine.
 *
 * Calculates Compute, Storage (₹2/GB-month), Data Transfer Out (₹5/GB), and Total Monthly Cost
 * for ALL FIVE options:
 *   1. On-Demand IaaS (selected tier: Small ₹4/hr, Medium ₹8/hr, or Large ₹16/hr)
 *   2. Reserved IaaS (40% discount, charged for all 720 hours/month)
 *   3. PaaS (₹6/hr, 150 req/s, scales 1 instance at a time)
 *   4. SaaS (₹150/user/month, unlimited capacity)
 *   5. On-Premise (₹2,40,000 amortized over 36 months + ₹3,000/month power & upkeep, 400 req/s)
 */
export function estimateWorkloadCosts(input) {
  const {
    name,
    description,
    instanceType,
    users,
    storageGB,
    dataTransferGB,
    hoursPerMonth = SYSTEM_PARAMETERS.hoursPerMonth,
    initialInstances = SYSTEM_PARAMETERS.minInstances,
    hourlyRps,
    onPremiseUnits = null,
  } = input;

  const iaasTier = RATE_CARD.iaasTiers[instanceType];
  if (!iaasTier) {
    throw new Error(`Unknown IaaS tier "${instanceType}".`);
  }

  // Shared storage & data transfer costs (identical formula across all 5 options)
  const storageCost = round2(storageGB * RATE_CARD.storage.ratePerGBMonth);
  const dataTransferCost = round2(dataTransferGB * RATE_CARD.dataTransferOut.ratePerGB);

  // Run exact deterministic 24-hour simulations for both On-Demand IaaS and PaaS
  const iaasSimulation = simulateAutoScaling({
    hourlyRps,
    platform: 'iaas',
    instanceType,
    initialInstances,
    hoursPerMonth,
  });

  const paasSimulation = simulateAutoScaling({
    hourlyRps,
    platform: 'paas',
    instanceType,
    initialInstances,
    hoursPerMonth,
  });

  const peakRps = iaasSimulation.summary.peakRps;

  // 1. On-Demand IaaS (scaled monthly compute)
  const onDemandCompute = iaasSimulation.summary.scaledMonthlyCost;
  const onDemandOption = {
    id: 'on-demand-iaas',
    name: `On-Demand ${iaasTier.name}`,
    category: 'On-Demand IaaS',
    computeCost: onDemandCompute,
    storageCost,
    dataTransferCost,
    totalMonthlyCost: round2(onDemandCompute + storageCost + dataTransferCost),
    capacityPerUnitRps: iaasTier.capacityRps,
    safeCapacityPerUnitRps: iaasTier.safeCapacityRps,
    instancesUsed: `${iaasSimulation.summary.minActiveInstances}–${iaasSimulation.summary.peakActiveInstances} (scaled)`,
    slaBreachHours: iaasSimulation.summary.slaBreachHoursCount,
    fixedPeakComputeWithoutScaling: iaasSimulation.summary.fixedPeakMonthlyCost,
    moneySavedByScaling: iaasSimulation.summary.moneySavedMonthly,
    overProvisioningWastePercent: iaasSimulation.summary.overProvisioningWastePercent,
    formula: `${iaasSimulation.summary.totalScaledInstanceHours24h} inst-hrs/day × (₹${iaasTier.hourlyRate}/hr) × (${hoursPerMonth}/24 days)`,
  };

  // 2. Reserved IaaS (40% discount, ALL 720 hours/month sized for peak demand)
  const reservedInstances = iaasSimulation.summary.fixedPeakInstances;
  const reservedHours = RATE_CARD.reservedIaas.billingHoursPerMonth; // always 720
  const reservedHourlyEffective = iaasTier.hourlyRate * RATE_CARD.reservedIaas.effectiveMultiplier;
  const reservedCompute = round2(reservedInstances * reservedHourlyEffective * reservedHours);
  const reservedOption = {
    id: 'reserved-iaas',
    name: `Reserved ${iaasTier.name}`,
    category: 'Reserved IaaS',
    computeCost: reservedCompute,
    storageCost,
    dataTransferCost,
    totalMonthlyCost: round2(reservedCompute + storageCost + dataTransferCost),
    capacityPerUnitRps: iaasTier.capacityRps,
    safeCapacityPerUnitRps: iaasTier.safeCapacityRps,
    instancesUsed: `${reservedInstances} fixed (720h/mo)`,
    slaBreachHours: 0,
    discountRatePercent: RATE_CARD.reservedIaas.discountRate * 100,
    billingHours: reservedHours,
    formula: `${reservedInstances} inst × ₹${iaasTier.hourlyRate}/hr × 0.60 (40% off) × 720 hrs/mo`,
  };

  // 3. PaaS (₹6/hr, 150 req/s, scales one instance at a time)
  const paasCompute = paasSimulation.summary.scaledMonthlyCost;
  const paasOption = {
    id: 'paas',
    name: 'PaaS (Managed)',
    category: 'PaaS',
    computeCost: paasCompute,
    storageCost,
    dataTransferCost,
    totalMonthlyCost: round2(paasCompute + storageCost + dataTransferCost),
    capacityPerUnitRps: RATE_CARD.paas.capacityRps,
    safeCapacityPerUnitRps: RATE_CARD.paas.safeCapacityRps,
    instancesUsed: `${paasSimulation.summary.minActiveInstances}–${paasSimulation.summary.peakActiveInstances} (±1/hr)`,
    slaBreachHours: paasSimulation.summary.slaBreachHoursCount,
    fixedPeakComputeWithoutScaling: paasSimulation.summary.fixedPeakMonthlyCost,
    moneySavedByScaling: paasSimulation.summary.moneySavedMonthly,
    overProvisioningWastePercent: paasSimulation.summary.overProvisioningWastePercent,
    formula: `${paasSimulation.summary.totalScaledInstanceHours24h} inst-hrs/day × ₹${RATE_CARD.paas.hourlyRate}/hr × (${hoursPerMonth}/24 days)`,
  };

  // 4. SaaS (₹150/user/month, unlimited capacity)
  const saasCompute = round2(users * RATE_CARD.saas.ratePerUserMonth);
  const saasOption = {
    id: 'saas',
    name: 'SaaS',
    category: 'SaaS',
    computeCost: saasCompute,
    storageCost,
    dataTransferCost,
    totalMonthlyCost: round2(saasCompute + storageCost + dataTransferCost),
    capacityPerUnitRps: null,
    safeCapacityPerUnitRps: null,
    instancesUsed: `Unlimited (${users} users)`,
    slaBreachHours: 0,
    users,
    formula: `${users} users × ₹${RATE_CARD.saas.ratePerUserMonth}/user/month`,
  };

  // 5. On-Premise (₹2,40,000 / 36 + ₹3,000/month power & upkeep, 400 req/s per server)
  const onPremServersNeeded = computeInstancesNeeded(
    peakRps,
    RATE_CARD.onPremise.capacityRps,
    SYSTEM_PARAMETERS.targetUtilisation
  );
  const onPremServerCount = onPremiseUnits ?? onPremServersNeeded;
  const amortizedCapexPerServer = RATE_CARD.onPremise.monthlyCapexAmortized;
  const upkeepPerServer = RATE_CARD.onPremise.monthlyPowerAndUpkeep;
  const onPremMonthlyPerServer = amortizedCapexPerServer + upkeepPerServer;
  const onPremCompute = round2(onPremServerCount * onPremMonthlyPerServer);
  const onPremSafeCapacityTotal = round2(onPremServerCount * RATE_CARD.onPremise.safeCapacityRps);
  const onPremExceedsCapacity = peakRps > onPremSafeCapacityTotal;

  const onPremOption = {
    id: 'on-premise',
    name: 'On-Premise',
    category: 'On-Premise',
    computeCost: onPremCompute,
    storageCost,
    dataTransferCost,
    totalMonthlyCost: round2(onPremCompute + storageCost + dataTransferCost),
    capacityPerUnitRps: RATE_CARD.onPremise.capacityRps,
    safeCapacityPerUnitRps: RATE_CARD.onPremise.safeCapacityRps,
    serversCount: onPremServerCount,
    serversNeededAt70Pct: onPremServersNeeded,
    exceedsSafeCapacity: onPremExceedsCapacity,
    monthlyCapexAmortized: round2(onPremServerCount * amortizedCapexPerServer),
    monthlyPowerAndUpkeep: round2(onPremServerCount * upkeepPerServer),
    instancesUsed: `${onPremServerCount} server(s) (${onPremServerCount * RATE_CARD.onPremise.capacityRps} req/s raw)`,
    slaBreachHours: onPremExceedsCapacity
      ? hourlyRps.filter((r) => r > onPremSafeCapacityTotal).length
      : 0,
    formula: `${onPremServerCount} × ((₹2,40,000 ÷ 36) + ₹3,000) = ${onPremServerCount} × ₹${round2(onPremMonthlyPerServer)}/mo`,
  };

  const options = [onDemandOption, reservedOption, paasOption, saasOption, onPremOption];
  const sorted = [...options].sort((a, b) => a.totalMonthlyCost - b.totalMonthlyCost);
  const cheapest = sorted[0];
  const highest = sorted[sorted.length - 1];

  const enrichedOptions = options.map((opt) => ({
    ...opt,
    isCheapest: opt.id === cheapest.id,
    savingsVsHighest: round2(highest.totalMonthlyCost - opt.totalMonthlyCost),
    savingsPercentVsHighest:
      highest.totalMonthlyCost > 0
        ? round2(((highest.totalMonthlyCost - opt.totalMonthlyCost) / highest.totalMonthlyCost) * 100)
        : 0,
  }));

  // Recommend cheapest option that has zero capacity/SLA shortfall; otherwise cheapest overall
  const zeroBreachSorted = sorted.filter((o) => o.slaBreachHours === 0);
  const recommended = zeroBreachSorted[0] || cheapest;

  return {
    name,
    description,
    currency: RATE_CARD.currency,
    currencySymbol: RATE_CARD.currencySymbol,
    isOfficialData: true,
    metadata: {
      variant: getVariantMetadata(),
      rateCard: getRateCardMetadata(),
    },
    input: {
      name,
      description,
      instanceType,
      users,
      storageGB,
      dataTransferGB,
      hoursPerMonth,
      initialInstances,
      hourlyRps,
      onPremiseUnits,
    },
    sharedCosts: {
      storageRatePerGBMonth: RATE_CARD.storage.ratePerGBMonth,
      storageCost,
      dataTransferRatePerGB: RATE_CARD.dataTransferOut.ratePerGB,
      dataTransferCost,
    },
    summary: {
      peakRps,
      avgRps: iaasSimulation.summary.avgRps,
      cheapestOptionId: cheapest.id,
      cheapestOptionName: cheapest.name,
      cheapestMonthlyCost: cheapest.totalMonthlyCost,
      recommendedOptionId: recommended.id,
      recommendedOptionName: recommended.name,
      recommendedMonthlyCost: recommended.totalMonthlyCost,
      highestMonthlyCost: highest.totalMonthlyCost,
      maxMonthlySavings: round2(highest.totalMonthlyCost - cheapest.totalMonthlyCost),
      iaasScalingSavingsMonthly: iaasSimulation.summary.moneySavedMonthly,
      iaasOverProvisioningWastePercent: iaasSimulation.summary.overProvisioningWastePercent,
      iaasSlaBreachHoursCount: iaasSimulation.summary.slaBreachHoursCount,
      paasSlaBreachHoursCount: paasSimulation.summary.slaBreachHoursCount,
    },
    options: enrichedOptions,
    optionsById: {
      onDemandIaas: enrichedOptions.find((o) => o.id === 'on-demand-iaas'),
      reservedIaas: enrichedOptions.find((o) => o.id === 'reserved-iaas'),
      paas: enrichedOptions.find((o) => o.id === 'paas'),
      saas: enrichedOptions.find((o) => o.id === 'saas'),
      onPremise: enrichedOptions.find((o) => o.id === 'on-premise'),
    },
    simulations: {
      iaas: iaasSimulation,
      paas: paasSimulation,
    },
  };
}

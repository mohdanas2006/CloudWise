import { estimateWorkloadCosts } from './pricing.js';
import { PERSONAL_VARIANT } from '../config/personalVariant.js';
import { RATE_CARD } from '../config/rateCard.js';

function round2(value) {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

/**
 * Compares any two saved scenario records side-by-side.
 */
export function compareTwoScenarios(left, right) {
  const leftEstimate = left.estimate || estimateWorkloadCosts(left.workload);
  const rightEstimate = right.estimate || estimateWorkloadCosts(right.workload);

  const optionIds = ['on-demand-iaas', 'reserved-iaas', 'paas', 'saas', 'on-premise'];
  const optionDeltas = optionIds.map((id) => {
    const lOpt = leftEstimate.options.find((o) => o.id === id);
    const rOpt = rightEstimate.options.find((o) => o.id === id);
    const diff = round2((rOpt?.totalMonthlyCost || 0) - (lOpt?.totalMonthlyCost || 0));
    return {
      id,
      name: lOpt?.name || rOpt?.name || id,
      category: lOpt?.category || rOpt?.category || id,
      left: lOpt,
      right: rOpt,
      monthlyCostDeltaRightMinusLeft: diff,
      cheaperSide: diff === 0 ? 'tie' : diff > 0 ? 'left' : 'right',
    };
  });

  const bestDelta = round2(
    rightEstimate.summary.cheapestMonthlyCost - leftEstimate.summary.cheapestMonthlyCost
  );

  return {
    currency: RATE_CARD.currency,
    currencySymbol: RATE_CARD.currencySymbol,
    left: {
      id: left.id,
      name: left.name,
      description: left.description,
      createdAt: left.createdAt,
      workload: left.workload,
      estimate: leftEstimate,
    },
    right: {
      id: right.id,
      name: right.name,
      description: right.description,
      createdAt: right.createdAt,
      workload: right.workload,
      estimate: rightEstimate,
    },
    deltas: {
      peakRpsDiff: round2(rightEstimate.summary.peakRps - leftEstimate.summary.peakRps),
      storageGBDiff: round2(right.workload.storageGB - left.workload.storageGB),
      dataTransferGBDiff: round2(right.workload.dataTransferGB - left.workload.dataTransferGB),
      usersDiff: right.workload.users - left.workload.users,
      cheapestCostDiffRightMinusLeft: bestDelta,
      cheaperOverall: bestDelta === 0 ? 'tie' : bestDelta > 0 ? 'left' : 'right',
    },
    optionComparison: optionDeltas,
  };
}

export function getDefaultFiveOptionComparison() {
  return estimateWorkloadCosts(PERSONAL_VARIANT.defaultWorkload);
}

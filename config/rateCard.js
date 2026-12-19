/**
 * OFFICIAL ABES FICTIONAL RATE CARD
 * Cloud Hackathon 2026 — Problem 2: CloudWise
 *
 * Every rate below matches the official specification verbatim.
 * No hidden multipliers, free allowances, or unrequested fees are added.
 */

import { SYSTEM_PARAMETERS } from './personalVariant.js';

export const RATE_CARD = {
  isOfficialRateCardLoaded: true,
  source: 'OFFICIAL_ABES_CLOUD_HACKATHON_2026_PROBLEM_2',
  version: '2026.1',
  currency: 'INR',
  currencySymbol: '₹',
  hoursPerMonth: SYSTEM_PARAMETERS.hoursPerMonth,
  targetUtilisation: SYSTEM_PARAMETERS.targetUtilisation,
  minInstances: SYSTEM_PARAMETERS.minInstances,
  scaleUpDelayHours: SYSTEM_PARAMETERS.scaleUpDelayHours,

  /**
   * IaaS On-Demand compute tiers.
   */
  iaasTiers: {
    'iaas-small': {
      id: 'iaas-small',
      name: 'IaaS Small',
      hourlyRate: 4, // ₹4/hour
      capacityRps: 100, // 100 req/s
      safeCapacityRps: 70, // 100 × 0.70
      description: 'Entry virtual machine for low-to-moderate web traffic',
    },
    'iaas-medium': {
      id: 'iaas-medium',
      name: 'IaaS Medium',
      hourlyRate: 8, // ₹8/hour
      capacityRps: 200, // 200 req/s
      safeCapacityRps: 140, // 200 × 0.70
      description: 'Balanced general-purpose VM for production APIs',
    },
    'iaas-large': {
      id: 'iaas-large',
      name: 'IaaS Large',
      hourlyRate: 16, // ₹16/hour
      capacityRps: 400, // 400 req/s
      safeCapacityRps: 280, // 400 × 0.70
      description: 'High-capacity VM for demanding traffic bursts',
    },
  },

  /**
   * Reserved IaaS pricing rule: 40% discount, billed for all 720 hours/month.
   */
  reservedIaas: {
    id: 'reserved-iaas',
    name: 'Reserved IaaS',
    discountRate: 0.4, // 40% discount
    effectiveMultiplier: 0.6, // pay 60% of on-demand hourly rate
    billingHoursPerMonth: 720, // charged for all 720 hours/month
    description: '1-year commitment pricing: 40% off hourly rate, charged for all 720 hrs/month',
  },

  /**
   * PaaS pricing rule: ₹6/hour per instance, 150 req/s capacity, scales 1 instance at a time.
   */
  paas: {
    id: 'paas',
    name: 'PaaS',
    hourlyRate: 6, // ₹6/hour per instance
    capacityRps: 150, // 150 req/s per instance
    safeCapacityRps: 105, // 150 × 0.70
    maxScaleStepPerHour: 1, // scales one instance at a time
    description: 'Managed platform scaling one instance at a time (1-hour scale-up delay)',
  },

  /**
   * SaaS pricing rule: ₹150/user/month, unlimited capacity.
   */
  saas: {
    id: 'saas',
    name: 'SaaS',
    ratePerUserMonth: 150, // ₹150/user/month
    capacityRps: null, // Unlimited capacity
    description: 'Fully managed software billed per user/month with unlimited traffic capacity',
  },

  /**
   * On-Premise pricing rule:
   * ₹2,40,000 one-time CapEx amortized over 36 months + ₹3,000/month power & upkeep.
   * Capacity: 400 req/s.
   */
  onPremise: {
    id: 'on-premise',
    name: 'On-Premise',
    oneTimeCost: 240000, // ₹2,40,000
    amortizationMonths: 36, // 36 months
    monthlyCapexAmortized: 240000 / 36, // ₹6,666.6667/month
    monthlyPowerAndUpkeep: 3000, // ₹3,000/month
    capacityRps: 400, // 400 req/s per unit
    safeCapacityRps: 280, // 400 × 0.70
    description: 'Dedicated hardware: ₹2,40,000 / 36 mo + ₹3,000/mo power & upkeep',
  },

  /**
   * Shared infrastructure line items (applied cleanly to all 5 options).
   */
  storage: {
    ratePerGBMonth: 2, // ₹2/GB-month
  },

  dataTransferOut: {
    ratePerGB: 5, // ₹5/GB
  },
};

export function getRateCardMetadata() {
  return {
    isOfficialRateCardLoaded: RATE_CARD.isOfficialRateCardLoaded,
    source: RATE_CARD.source,
    version: RATE_CARD.version,
    currency: RATE_CARD.currency,
    currencySymbol: RATE_CARD.currencySymbol,
    hoursPerMonth: RATE_CARD.hoursPerMonth,
    targetUtilisation: RATE_CARD.targetUtilisation,
    minInstances: RATE_CARD.minInstances,
    scaleUpDelayHours: RATE_CARD.scaleUpDelayHours,
  };
}

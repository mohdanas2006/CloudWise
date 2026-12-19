/**
 * CENTRALIZED SYSTEM PARAMETERS & STUDENT VARIANT LABEL
 * Official Cloud Hackathon 2026 — Problem 2: CloudWise
 *
 * IMPORTANT:
 * All students share the EXACT same system parameters and ABES fictional rate card.
 * Roll number 724 (last two digits: 24, variant: VAR-24) is the student's identity label, NOT a separate scaling ruleset.
 */

export const SYSTEM_PARAMETERS = {
  targetUtilisation: 0.7, // 70% target utilisation per instance
  targetUtilisationPercent: 70,
  minInstances: 1, // Minimum 1 instance at every hour
  scaleUpDelayHours: 1, // A newly added instance serves traffic only from the next hour
  hoursPerMonth: 720, // Standard 30-day billing month (30 × 24 = 720 hours)
  hoursPerDay: 24,
  onPremiseAmortizationMonths: 36, // ₹2,40,000 amortized over 36 months
  reservedDiscountRate: 0.4, // 40% discount for Reserved IaaS
};

export const PERSONAL_VARIANT = {
  isOfficialVariantLoaded: true,
  status: 'OFFICIAL_VERIFIED',

  student: {
    institution: 'ABES Engineering College',
    department: 'Department of Computer Science & Engineering',
    program: 'B.Tech 2nd Year — Cloud Hackathon 2026',
    problem: 'Problem 2 — CloudWise',
    projectName: 'CloudWise – Smart Cloud Service & Cost Advisor',
    rollNumber: 724,
    rollNumberLastTwoDigits: 24,
    variantId: 'VAR-24',
  },

  /**
   * Shared official system parameters (identical for all students).
   */
  system: { ...SYSTEM_PARAMETERS },

  /**
   * Default editable 24-hour workload (requests/sec per hour, 00:00 to 23:00).
   * Users can edit every single hour in the Simulator, Calculator, or POST /api/estimate.
   */
  defaultWorkload: {
    name: 'Campus Web Portal — 24h Traffic',
    description: 'Diurnal request profile demonstrating 1-hour scale-up delay, peak sizing, and off-peak scale-in.',
    instanceType: 'iaas-medium',
    users: 120,
    storageGB: 250,
    dataTransferGB: 500,
    hoursPerMonth: SYSTEM_PARAMETERS.hoursPerMonth,
    initialInstances: SYSTEM_PARAMETERS.minInstances,
    hourlyRps: [
      45, 35, 30, 28, 35, 65,
      120, 195, 290, 360, 410, 460,
      430, 340, 275, 250, 310, 395,
      330, 230, 165, 115, 75, 50,
    ],
  },
};

export function getVariantMetadata() {
  return {
    rollNumber: PERSONAL_VARIANT.student.rollNumber,
    rollNumberLastTwoDigits: PERSONAL_VARIANT.student.rollNumberLastTwoDigits,
    variantId: PERSONAL_VARIANT.student.variantId,
    isOfficialVariantLoaded: PERSONAL_VARIANT.isOfficialVariantLoaded,
    status: PERSONAL_VARIANT.status,
    note: 'All students share identical official system parameters; Roll #724 (variant VAR-24) is the identity label.',
  };
}

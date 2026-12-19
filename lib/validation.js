import { RATE_CARD } from '../config/rateCard.js';
import { PERSONAL_VARIANT, SYSTEM_PARAMETERS } from '../config/personalVariant.js';

export const SERVICE_ADVISOR_ENUMS = {
  applicationType: ['custom-app', 'web-api', 'standard-software', 'ml-hpc', 'legacy-erp'],
  technicalExpertise: ['high', 'medium', 'low'],
  budget: ['low', 'medium', 'high'],
  infrastructureControl: ['high', 'medium', 'low'],
  maintenancePreference: ['self-managed', 'minimal', 'none'],
  applicationManagement: ['full-custom', 'code-only', 'vendor-managed'],
};

export const DEPLOYMENT_ADVISOR_ENUMS = {
  securityRequirement: ['critical', 'high', 'standard', 'collaborative'],
  budget: ['low', 'medium', 'high'],
  scalabilityRequirement: ['elastic-high', 'moderate', 'predictable'],
  organizationType: ['startup-sme', 'enterprise', 'government-healthcare', 'academic-consortium'],
  controlRequirement: ['full-dedicated', 'balanced', 'low-managed'],
};

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function isFiniteNumber(value) {
  return typeof value === 'number' && Number.isFinite(value);
}

function asNumber(value) {
  if (typeof value === 'number') return value;
  if (typeof value === 'string' && value.trim() !== '') return Number(value);
  return NaN;
}

export function isValidUuid(id) {
  return typeof id === 'string' && UUID_REGEX.test(id);
}

export function validateServiceRecommendationInput(raw = {}) {
  const errors = {};
  const data = {};

  if (!raw || typeof raw !== 'object') {
    return { valid: false, errors: { body: 'Request body must be a JSON object.' }, data: null };
  }

  for (const [field, allowed] of Object.entries(SERVICE_ADVISOR_ENUMS)) {
    const val = raw[field];
    if (!val || typeof val !== 'string' || !allowed.includes(val)) {
      errors[field] = `Invalid ${field}. Allowed values: ${allowed.join(', ')}.`;
    } else {
      data[field] = val;
    }
  }

  return { valid: Object.keys(errors).length === 0, errors, data };
}

export function validateDeploymentRecommendationInput(raw = {}) {
  const errors = {};
  const data = {};

  if (!raw || typeof raw !== 'object') {
    return { valid: false, errors: { body: 'Request body must be a JSON object.' }, data: null };
  }

  for (const [field, allowed] of Object.entries(DEPLOYMENT_ADVISOR_ENUMS)) {
    const val = raw[field];
    if (!val || typeof val !== 'string' || !allowed.includes(val)) {
      errors[field] = `Invalid ${field}. Allowed values: ${allowed.join(', ')}.`;
    } else {
      data[field] = val;
    }
  }

  return { valid: Object.keys(errors).length === 0, errors, data };
}

/**
 * Validates workload JSON for POST /api/estimate, POST /api/calculate,
 * POST /api/simulate, and POST /api/scenarios.
 */
export function validateWorkloadInput(raw = {}) {
  const errors = {};

  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return { valid: false, errors: { body: 'Request body must be a JSON object.' }, data: null };
  }

  const defaults = PERSONAL_VARIANT.defaultWorkload;

  const name = raw.name === undefined ? defaults.name : String(raw.name).trim();
  if (!name || name.length > 120) {
    errors.name = 'name must be a non-empty string up to 120 characters.';
  }

  const description =
    raw.description === undefined ? '' : String(raw.description).trim().slice(0, 500);

  const instanceType = raw.instanceType ?? defaults.instanceType;
  if (!RATE_CARD.iaasTiers[instanceType]) {
    errors.instanceType = `Unknown instanceType "${instanceType}". Allowed: ${Object.keys(RATE_CARD.iaasTiers).join(', ')}.`;
  }

  const users = asNumber(raw.users ?? defaults.users);
  if (!isFiniteNumber(users) || !Number.isInteger(users) || users < 0 || users > 1000000) {
    errors.users = 'users must be a non-negative integer between 0 and 1,000,000.';
  }

  const storageGB = asNumber(raw.storageGB ?? defaults.storageGB);
  if (!isFiniteNumber(storageGB) || storageGB < 0 || storageGB > 1000000) {
    errors.storageGB = 'storageGB must be a finite number between 0 and 1,000,000.';
  }

  const dataTransferGB = asNumber(raw.dataTransferGB ?? raw.networkEgressGB ?? defaults.dataTransferGB);
  if (!isFiniteNumber(dataTransferGB) || dataTransferGB < 0 || dataTransferGB > 10000000) {
    errors.dataTransferGB = 'dataTransferGB must be a finite number between 0 and 10,000,000.';
  }

  const hoursPerMonth = asNumber(raw.hoursPerMonth ?? raw.billingHours ?? SYSTEM_PARAMETERS.hoursPerMonth);
  if (!isFiniteNumber(hoursPerMonth) || hoursPerMonth < 1 || hoursPerMonth > 744) {
    errors.hoursPerMonth = 'hoursPerMonth must be between 1 and 744.';
  }

  const initialInstances = asNumber(raw.initialInstances ?? SYSTEM_PARAMETERS.minInstances);
  if (
    !isFiniteNumber(initialInstances) ||
    !Number.isInteger(initialInstances) ||
    initialInstances < SYSTEM_PARAMETERS.minInstances ||
    initialInstances > 1000
  ) {
    errors.initialInstances = `initialInstances must be an integer between ${SYSTEM_PARAMETERS.minInstances} and 1000.`;
  }

  // Hourly RPS (supports explicit 24h array, or uniform peakRps convenience fallback if explicitly supplied)
  let hourlyRps;
  if (raw.hourlyRps !== undefined) {
    hourlyRps = raw.hourlyRps;
  } else if (raw.rpsProfile24h !== undefined) {
    hourlyRps = raw.rpsProfile24h;
  } else if (raw.peakRps !== undefined) {
    const peak = asNumber(raw.peakRps);
    if (!isFiniteNumber(peak) || peak < 0 || peak > 1000000) {
      errors.peakRps = 'peakRps must be a finite number between 0 and 1,000,000.';
    } else {
      hourlyRps = Array(24).fill(peak);
    }
  } else {
    hourlyRps = [...defaults.hourlyRps];
  }

  if (!errors.peakRps) {
    if (!Array.isArray(hourlyRps) || hourlyRps.length !== 24) {
      errors.hourlyRps = 'hourlyRps must be an array of exactly 24 hourly request/sec values.';
    } else {
      const parsed = hourlyRps.map((v) => asNumber(v));
      if (parsed.some((n) => !isFiniteNumber(n) || n < 0 || n > 1000000)) {
        errors.hourlyRps = 'Every entry in hourlyRps must be a non-negative number between 0 and 1,000,000.';
      } else {
        hourlyRps = parsed;
      }
    }
  }

  const platform = raw.platform ?? 'iaas';
  if (!['iaas', 'paas'].includes(platform)) {
    errors.platform = 'platform must be "iaas" or "paas".';
  }

  const onPremiseUnits =
    raw.onPremiseUnits === undefined ? null : asNumber(raw.onPremiseUnits);
  if (
    onPremiseUnits !== null &&
    (!isFiniteNumber(onPremiseUnits) || !Number.isInteger(onPremiseUnits) || onPremiseUnits < 1 || onPremiseUnits > 500)
  ) {
    errors.onPremiseUnits = 'onPremiseUnits must be an integer between 1 and 500.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
    data: {
      name,
      description,
      instanceType,
      users,
      storageGB,
      dataTransferGB,
      hoursPerMonth,
      initialInstances,
      hourlyRps,
      platform,
      onPremiseUnits,
    },
  };
}

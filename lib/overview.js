import { recommendServiceModel } from './recommendation.js';
import { recommendDeploymentModel } from './deployment.js';
import { estimateWorkloadCosts } from './pricing.js';
import { PERSONAL_VARIANT } from '../config/personalVariant.js';

export function buildOverviewProps() {
  const serviceRec = recommendServiceModel({
    applicationType: 'web-api',
    technicalExpertise: 'medium',
    budget: 'medium',
    infrastructureControl: 'medium',
    maintenancePreference: 'minimal',
    applicationManagement: 'code-only',
  });

  const deploymentRec = recommendDeploymentModel({
    securityRequirement: 'standard',
    budget: 'medium',
    scalabilityRequirement: 'elastic-high',
    organizationType: 'startup-sme',
    controlRequirement: 'low-managed',
  });

  const estimate = estimateWorkloadCosts(PERSONAL_VARIANT.defaultWorkload);

  return { serviceRec, deploymentRec, estimate };
}

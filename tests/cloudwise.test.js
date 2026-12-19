import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import { PERSONAL_VARIANT, SYSTEM_PARAMETERS } from '../config/personalVariant.js';
import { RATE_CARD } from '../config/rateCard.js';
import { computeInstancesNeeded, simulateAutoScaling } from '../lib/autoscaling.js';
import { estimateWorkloadCosts } from '../lib/pricing.js';
import { compareTwoScenarios } from '../lib/comparison.js';
import { createScenariosRepository } from '../lib/scenariosRepo.js';
import { recommendServiceModel, SERVICE_WEIGHT_RULES } from '../lib/recommendation.js';
import { recommendDeploymentModel, DEPLOYMENT_WEIGHT_RULES } from '../lib/deployment.js';
import { validateWorkloadInput, isValidUuid } from '../lib/validation.js';

describe('Official System Parameters & Rate Card (ABES Hackathon 2026)', () => {
  it('keeps Roll #724 as student identity with personal variant VAR-24 and official shared parameters', () => {
    assert.equal(PERSONAL_VARIANT.student.rollNumber, 724);
    assert.equal(PERSONAL_VARIANT.student.rollNumberLastTwoDigits, 24);
    assert.equal(PERSONAL_VARIANT.student.variantId, 'VAR-24');
    assert.equal(PERSONAL_VARIANT.isOfficialVariantLoaded, true);
    assert.equal(SYSTEM_PARAMETERS.targetUtilisation, 0.7);
    assert.equal(SYSTEM_PARAMETERS.minInstances, 1);
    assert.equal(SYSTEM_PARAMETERS.scaleUpDelayHours, 1);
    assert.equal(SYSTEM_PARAMETERS.hoursPerMonth, 720);
  });

  it('matches every single official ABES fictional rate card number verbatim', () => {
    assert.equal(RATE_CARD.iaasTiers['iaas-small'].hourlyRate, 4);
    assert.equal(RATE_CARD.iaasTiers['iaas-small'].capacityRps, 100);

    assert.equal(RATE_CARD.iaasTiers['iaas-medium'].hourlyRate, 8);
    assert.equal(RATE_CARD.iaasTiers['iaas-medium'].capacityRps, 200);

    assert.equal(RATE_CARD.iaasTiers['iaas-large'].hourlyRate, 16);
    assert.equal(RATE_CARD.iaasTiers['iaas-large'].capacityRps, 400);

    assert.equal(RATE_CARD.reservedIaas.discountRate, 0.4);
    assert.equal(RATE_CARD.reservedIaas.billingHoursPerMonth, 720);

    assert.equal(RATE_CARD.paas.hourlyRate, 6);
    assert.equal(RATE_CARD.paas.capacityRps, 150);
    assert.equal(RATE_CARD.paas.maxScaleStepPerHour, 1);

    assert.equal(RATE_CARD.saas.ratePerUserMonth, 150);
    assert.equal(RATE_CARD.saas.capacityRps, null);

    assert.equal(RATE_CARD.onPremise.oneTimeCost, 240000);
    assert.equal(RATE_CARD.onPremise.amortizationMonths, 36);
    assert.equal(RATE_CARD.onPremise.monthlyPowerAndUpkeep, 3000);
    assert.equal(RATE_CARD.onPremise.capacityRps, 400);

    assert.equal(RATE_CARD.storage.ratePerGBMonth, 2);
    assert.equal(RATE_CARD.dataTransferOut.ratePerGB, 5);
  });
});

describe('70% Target Utilisation & Minimum Instance Calculation', () => {
  it('computes ceiling(rps / (capacity × 0.70)) accurately', () => {
    // IaaS Small: 100 × 0.70 = 70 req/s safe per instance
    assert.equal(computeInstancesNeeded(70, 100), 1);
    assert.equal(computeInstancesNeeded(71, 100), 2);
    assert.equal(computeInstancesNeeded(140, 100), 2);
    assert.equal(computeInstancesNeeded(141, 100), 3);

    // IaaS Medium: 200 × 0.70 = 140 req/s safe per instance
    assert.equal(computeInstancesNeeded(140, 200), 1);
    assert.equal(computeInstancesNeeded(280, 200), 2);
    assert.equal(computeInstancesNeeded(281, 200), 3);

    // PaaS: 150 × 0.70 = 105 req/s safe per instance
    assert.equal(computeInstancesNeeded(105, 150), 1);
    assert.equal(computeInstancesNeeded(106, 150), 2);
  });

  it('never drops below minimum 1 instance even at 0 req/s', () => {
    assert.equal(computeInstancesNeeded(0, 100), 1);
    assert.equal(computeInstancesNeeded(0, 400), 1);
  });
});

describe('1-Hour Scale-Up Delay, SLA Breaches & PaaS Single-Step Scaling', () => {
  it('delays IaaS scale-up by 1 hour and records an SLA breach during spike hour', () => {
    const hourlyRps = Array(24).fill(50);
    hourlyRps[5] = 280; // needs ceil(280 / 140) = 2 on IaaS Medium
    hourlyRps[6] = 280;

    const sim = simulateAutoScaling({
      hourlyRps,
      platform: 'iaas',
      instanceType: 'iaas-medium',
      initialInstances: 1,
    });

    // Hour 5: active=1, needed=2 -> SLA breach! Queues +1 for hour 6
    assert.equal(sim.timeline[5].activeInstances, 1);
    assert.equal(sim.timeline[5].instancesNeeded, 2);
    assert.equal(sim.timeline[5].slaBreach, true);
    assert.equal(sim.timeline[5].bootingInstances, 1);

    // Hour 6: +1 activated, active=2, needed=2 -> NO breach
    assert.equal(sim.timeline[6].activeInstances, 2);
    assert.equal(sim.timeline[6].slaBreach, false);

    // Hour 7: demand back to 50 -> scales down next hour
    assert.equal(sim.slaBreaches.length, 1);
    assert.equal(sim.slaBreaches[0].hour, 5);
    assert.ok(sim.summary.moneySavedMonthly > 0);
    assert.ok(sim.summary.overProvisioningWastePercent > 0);
  });

  it('scales PaaS strictly one instance at a time under sudden surge', () => {
    const hourlyRps = Array(24).fill(50);
    // PaaS safe cap = 105 req/s. 315 req/s needs 3 instances!
    hourlyRps[2] = 315;
    hourlyRps[3] = 315;
    hourlyRps[4] = 315;

    const sim = simulateAutoScaling({
      hourlyRps,
      platform: 'paas',
      initialInstances: 1,
    });

    // Hour 2: active=1 (needs 3) -> breach, adds +1 (ready hr 3)
    assert.equal(sim.timeline[2].activeInstances, 1);
    assert.equal(sim.timeline[2].bootingInstances, 1);
    assert.equal(sim.timeline[2].slaBreach, true);

    // Hour 3: active=2 (needs 3) -> breach, adds +1 (ready hr 4)
    assert.equal(sim.timeline[3].activeInstances, 2);
    assert.equal(sim.timeline[3].bootingInstances, 1);
    assert.equal(sim.timeline[3].slaBreach, true);

    // Hour 4: active=3 (needs 3) -> healthy!
    assert.equal(sim.timeline[4].activeInstances, 3);
    assert.equal(sim.timeline[4].slaBreach, false);
    assert.equal(sim.summary.slaBreachHoursCount, 2);
  });
});

describe('5-Option Official Cost Breakdown', () => {
  it('calculates On-Demand IaaS, Reserved IaaS, PaaS, SaaS, and On-Premise separately', () => {
    const workload = {
      name: 'Steady 100 RPS Test',
      instanceType: 'iaas-large', // ₹16/hr, 400 req/s (safe 280)
      users: 50,
      storageGB: 100, // ₹200/mo
      dataTransferGB: 40, // ₹200/mo
      hoursPerMonth: 720,
      initialInstances: 1,
      hourlyRps: Array(24).fill(100), // always 1 instance for all models!
    };

    const validated = validateWorkloadInput(workload);
    assert.equal(validated.valid, true);

    const est = estimateWorkloadCosts(validated.data);
    assert.equal(est.options.length, 5);

    const sharedStorage = 100 * 2;
    const sharedTransfer = 40 * 5;

    // 1. On-Demand IaaS Large: 1 inst × ₹16 × 720 = ₹11,520
    assert.equal(est.optionsById.onDemandIaas.computeCost, 11520);
    assert.equal(est.optionsById.onDemandIaas.storageCost, sharedStorage);
    assert.equal(est.optionsById.onDemandIaas.dataTransferCost, sharedTransfer);
    assert.equal(est.optionsById.onDemandIaas.totalMonthlyCost, 11520 + 200 + 200);

    // 2. Reserved IaaS Large: 1 inst × ₹16 × 0.60 × 720 = ₹6,912
    assert.equal(est.optionsById.reservedIaas.computeCost, 6912);
    assert.equal(est.optionsById.reservedIaas.totalMonthlyCost, 6912 + 200 + 200);

    // 3. PaaS: 1 inst × ₹6 × 720 = ₹4,320
    assert.equal(est.optionsById.paas.computeCost, 4320);
    assert.equal(est.optionsById.paas.totalMonthlyCost, 4320 + 200 + 200);

    // 4. SaaS: 50 users × ₹150 = ₹7,500
    assert.equal(est.optionsById.saas.computeCost, 7500);
    assert.equal(est.optionsById.saas.totalMonthlyCost, 7500 + 200 + 200);

    // 5. On-Premise: (240000 / 36) + 3000 = 9666.67
    assert.equal(est.optionsById.onPremise.computeCost, 9666.67);
    assert.equal(est.optionsById.onPremise.totalMonthlyCost, 9666.67 + 200 + 200);
    assert.equal(est.summary.cheapestOptionId, 'paas');
  });

  it('rejects invalid workload input cleanly', () => {
    const bad = validateWorkloadInput({
      instanceType: 'nonexistent',
      hourlyRps: [10, 20],
      storageGB: -10,
    });
    assert.equal(bad.valid, false);
    assert.ok(bad.errors.instanceType);
    assert.ok(bad.errors.hourlyRps);
    assert.ok(bad.errors.storageGB);
  });
});

describe('Scenario Persistence & Side-by-Side Comparison (Repository Layer)', () => {
  it('saves, lists, loads, compares, and deletes scenarios via SQL queries', async () => {
    const store = new Map();
    const mockDb = {
      async query(sql, params = []) {
        if (sql.includes('CREATE TABLE')) return { rows: [], rowCount: 0 };
        if (sql.includes('INSERT INTO saved_scenarios')) {
          const [id, name, description, variantId, workloadJson, estimateJson] = params;
          const row = {
            id,
            name,
            description,
            variant_id: variantId,
            workload: JSON.parse(workloadJson),
            estimate: JSON.parse(estimateJson),
            created_at: new Date('2026-12-19T10:00:00.000Z'),
          };
          store.set(id, row);
          return { rows: [row], rowCount: 1 };
        }
        if (sql.includes('ORDER BY created_at DESC')) {
          return { rows: Array.from(store.values()), rowCount: store.size };
        }
        if (sql.includes('WHERE id = $1') && sql.includes('SELECT')) {
          const row = store.get(params[0]);
          return { rows: row ? [row] : [], rowCount: row ? 1 : 0 };
        }
        if (sql.includes('DELETE FROM saved_scenarios')) {
          const existed = store.delete(params[0]);
          return { rows: [], rowCount: existed ? 1 : 0 };
        }
        throw new Error(`Unexpected SQL: ${sql}`);
      },
    };

    const repo = createScenariosRepository(() => mockDb);

    const wA = validateWorkloadInput({
      name: 'Scenario A Low',
      users: 20,
      storageGB: 100,
      dataTransferGB: 50,
      hourlyRps: Array(24).fill(60),
    }).data;

    const wB = validateWorkloadInput({
      name: 'Scenario B High',
      users: 200,
      storageGB: 500,
      dataTransferGB: 400,
      hourlyRps: Array(24).fill(280),
    }).data;

    const savedA = await repo.createScenario(wA);
    const savedB = await repo.createScenario(wB);

    assert.equal(isValidUuid(savedA.id), true);
    assert.equal(savedA.shareUrl, `/scenario/${savedA.id}`);

    const list = await repo.listScenarios();
    assert.equal(list.length, 2);

    const loadedA = await repo.getScenarioById(savedA.id);
    assert.equal(loadedA.name, 'Scenario A Low');

    const cmp = compareTwoScenarios(savedA, savedB);
    assert.equal(cmp.optionComparison.length, 5);
    assert.equal(cmp.deltas.cheaperOverall, 'left');
    assert.ok(cmp.deltas.cheapestCostDiffRightMinusLeft > 0);

    const deleted = await repo.deleteScenarioById(savedA.id);
    assert.equal(deleted, true);
    assert.equal(await repo.getScenarioById(savedA.id), null);
  });
});

describe('Advisor Engines & Exported Decision Rules', () => {
  it('exports non-empty rule tables for the How We Decide page', () => {
    assert.equal(SERVICE_WEIGHT_RULES.length, 6);
    assert.equal(DEPLOYMENT_WEIGHT_RULES.length, 5);
  });

  it('recommends PaaS and Hybrid appropriately', () => {
    const svc = recommendServiceModel({
      applicationType: 'web-api',
      technicalExpertise: 'medium',
      budget: 'medium',
      infrastructureControl: 'medium',
      maintenancePreference: 'minimal',
      applicationManagement: 'code-only',
    });
    assert.equal(svc.recommended, 'paas');

    const dep = recommendDeploymentModel({
      securityRequirement: 'high',
      budget: 'medium',
      scalabilityRequirement: 'elastic-high',
      organizationType: 'enterprise',
      controlRequirement: 'balanced',
    });
    assert.equal(dep.recommended, 'hybrid');
  });
});

describe('24-Hour Consistency, Scale-Down & All IaaS Tiers Audit', () => {
  it('avoids floating-point phantom instances on exact 70% multiples', () => {
    assert.equal(computeInstancesNeeded(210, 300), 1);
    assert.equal(computeInstancesNeeded(420, 200), 3);
    assert.equal(computeInstancesNeeded(630, 150), 6);
    assert.equal(computeInstancesNeeded(840, 400), 3);
  });

  it('keeps timeline, SLA breach list, hourly cost, and summary consistent across all 24 hours', () => {
    for (const platform of ['iaas', 'paas']) {
      for (const instanceType of ['iaas-small', 'iaas-medium', 'iaas-large']) {
        const sim = simulateAutoScaling({
          hourlyRps: PERSONAL_VARIANT.defaultWorkload.hourlyRps,
          platform,
          instanceType,
          initialInstances: 1,
          hoursPerMonth: 720,
        });

        assert.equal(sim.timeline.length, 24);
        const breachRows = sim.timeline.filter((r) => r.slaBreach);
        assert.equal(breachRows.length, sim.slaBreaches.length);
        assert.equal(breachRows.length, sim.summary.slaBreachHoursCount);

        const sumHourlyCost = sim.timeline.reduce((s, r) => s + r.hourlyCost, 0);
        assert.equal(Math.round(sumHourlyCost * 100) / 100, sim.summary.scaledDailyCost);

        const sumInstHours = sim.timeline.reduce((s, r) => s + r.activeInstances, 0);
        assert.equal(sumInstHours, sim.summary.totalScaledInstanceHours24h);

        for (let h = 0; h < 24; h++) {
          const r = sim.timeline[h];
          assert.equal(r.hour, h);
          assert.ok(r.activeInstances >= 1);
          assert.ok(r.instancesNeeded >= 1);
          assert.equal(r.slaBreach, r.activeInstances < r.instancesNeeded);
          assert.equal(r.hourlyCost, r.activeInstances * sim.spec.hourlyRate);
        }
      }
    }
  });

  it('scales down IaaS immediately to demand and PaaS one instance at a time (never below 1)', () => {
    const profile = Array(24).fill(10);
    const iaasSim = simulateAutoScaling({
      hourlyRps: profile,
      platform: 'iaas',
      instanceType: 'iaas-medium',
      initialInstances: 4,
    });
    assert.equal(iaasSim.timeline[0].activeInstances, 4);
    assert.equal(iaasSim.timeline[1].activeInstances, 1);

    const paasSim = simulateAutoScaling({
      hourlyRps: profile,
      platform: 'paas',
      initialInstances: 4,
    });
    assert.equal(paasSim.timeline[0].activeInstances, 4);
    assert.equal(paasSim.timeline[1].activeInstances, 3);
    assert.equal(paasSim.timeline[2].activeInstances, 2);
    assert.equal(paasSim.timeline[3].activeInstances, 1);
    assert.equal(paasSim.timeline[4].activeInstances, 1);
  });

  it('calculates On-Demand & Reserved accurately for Small (₹4), Medium (₹8) and Large (₹16)', () => {
    const cases = [
      { id: 'iaas-small', rate: 4 },
      { id: 'iaas-medium', rate: 8 },
      { id: 'iaas-large', rate: 16 },
    ];
    for (const c of cases) {
      const est = estimateWorkloadCosts({
        name: c.id,
        instanceType: c.id,
        users: 0,
        storageGB: 0,
        dataTransferGB: 0,
        hoursPerMonth: 720,
        initialInstances: 1,
        hourlyRps: Array(24).fill(50),
      });
      assert.equal(est.optionsById.onDemandIaas.computeCost, c.rate * 720);
      assert.equal(est.optionsById.reservedIaas.computeCost, c.rate * 0.6 * 720);
      assert.equal(est.optionsById.saas.computeCost, 0);
    }
  });
});

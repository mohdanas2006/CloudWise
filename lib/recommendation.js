/**
 * Cloud Service Model Recommendation Engine (IaaS / PaaS / SaaS)
 * Aligns with Cloud Computing Unit 1 & Unit 2 (Service Models & Shared Responsibility).
 * Pure, deterministic, rule-based weighted scoring — zero randomness.
 */

export const SERVICE_MODEL_PROFILES = {
  iaas: {
    id: 'iaas',
    name: 'IaaS',
    fullName: 'Infrastructure as a Service',
    tagline: 'Maximum control over VMs, OS, networking, and storage.',
    managedByYou: ['Applications', 'Data', 'Runtime', 'Middleware', 'Operating System'],
    managedByProvider: ['Virtualization', 'Servers', 'Storage Hardware', 'Networking Hardware'],
    examples: 'AWS EC2, Azure Virtual Machines, Google Compute Engine',
    advantages: [
      'Complete control over operating system, kernel tuning, and custom network topologies.',
      'Supports legacy ERP workloads, custom binaries, and specialized GPU/HPC environments.',
      'Avoids platform lock-in by letting teams choose their own containers and orchestration.',
    ],
    disadvantages: [
      'Highest operational overhead: OS patching, hardening, scaling, and backups are your responsibility.',
      'Requires experienced DevOps or systems engineering staff.',
      'Idle virtual machines waste budget without disciplined auto-scaling policies.',
    ],
  },
  paas: {
    id: 'paas',
    name: 'PaaS',
    fullName: 'Platform as a Service',
    tagline: 'Focus purely on application code while the cloud manages the runtime.',
    managedByYou: ['Applications', 'Data'],
    managedByProvider: ['Runtime', 'Middleware', 'Operating System', 'Virtualization', 'Servers', 'Storage Hardware', 'Networking Hardware'],
    examples: 'Vercel, Heroku, Google App Engine, Azure App Service',
    advantages: [
      'Accelerates development speed with built-in CI/CD, runtime scaling, and managed SSL.',
      'Reduces infrastructure maintenance while still supporting custom application logic and APIs.',
      'Strong balance of cost predictability and developer productivity for small-to-medium teams.',
    ],
    disadvantages: [
      'Limited access to underlying OS internals, custom kernel modules, or low-level network configs.',
      'Potential vendor lock-in when relying on proprietary platform services.',
      'Can cost more per unit compute than finely tuned raw VMs at massive steady scale.',
    ],
  },
  saas: {
    id: 'saas',
    name: 'SaaS',
    fullName: 'Software as a Service',
    tagline: 'Ready-to-use software delivered over the browser with zero maintenance.',
    managedByYou: ['User Configuration', 'Business Data'],
    managedByProvider: ['Applications', 'Runtime', 'Middleware', 'Operating System', 'Virtualization', 'Servers', 'Storage Hardware', 'Networking Hardware'],
    examples: 'Google Workspace, Microsoft 365, Salesforce, Slack',
    advantages: [
      'Fastest time-to-value: launch immediately with no coding or server provisioning.',
      'Predictable subscription pricing with minimal internal IT expertise required.',
      'Automatic feature updates, security patches, and high availability managed by the vendor.',
    ],
    disadvantages: [
      'Minimal customization compared to bespoke applications built on IaaS or PaaS.',
      'Data residency, migration, and integration boundaries depend on vendor APIs.',
      'Per-seat licensing fees can accumulate rapidly as headcount grows.',
    ],
  },
};

export const SERVICE_WEIGHT_RULES = [
  {
    field: 'applicationType',
    label: 'Application Type',
    rules: {
      'custom-app': { iaas: 15, paas: 22, saas: 2, reason: 'Custom applications require deployable code runtimes, favoring PaaS or IaaS over turnkey SaaS.' },
      'web-api': { iaas: 10, paas: 25, saas: 2, reason: 'Modern web apps and APIs benefit most from managed PaaS pipelines and auto-scaling.' },
      'standard-software': { iaas: 2, paas: 6, saas: 25, reason: 'Standard business workflows (CRM, email, docs) are best served immediately by SaaS.' },
      'ml-hpc': { iaas: 25, paas: 12, saas: 3, reason: 'ML training and HPC jobs require custom GPU drivers and kernel-level control on IaaS.' },
      'legacy-erp': { iaas: 24, paas: 6, saas: 5, reason: 'Legacy enterprise software often requires exact OS dependencies provided by IaaS VMs.' },
    },
  },
  {
    field: 'technicalExpertise',
    label: 'Technical Expertise',
    rules: {
      high: { iaas: 18, paas: 14, saas: 4, reason: 'Strong engineering expertise enables operating IaaS infrastructure safely and efficiently.' },
      medium: { iaas: 8, paas: 18, saas: 10, reason: 'Moderate technical depth fits PaaS well by offloading OS patching and networking.' },
      low: { iaas: 1, paas: 8, saas: 18, reason: 'Low cloud-ops expertise makes zero-maintenance SaaS the lowest-risk option.' },
    },
  },
  {
    field: 'budget',
    label: 'Budget Profile',
    rules: {
      low: { iaas: 6, paas: 12, saas: 14, reason: 'Tight budgets favor low upfront operational cost and pay-as-you-go PaaS/SaaS tiers.' },
      medium: { iaas: 10, paas: 15, saas: 10, reason: 'Balanced budgets align strongly with PaaS productivity and predictable scaling.' },
      high: { iaas: 15, paas: 12, saas: 8, reason: 'Higher budgets can fund dedicated engineering and custom IaaS optimization.' },
    },
  },
  {
    field: 'infrastructureControl',
    label: 'Infrastructure Control',
    rules: {
      high: { iaas: 22, paas: 6, saas: 1, reason: 'Requiring full OS, network, and root-level control strongly points to IaaS.' },
      medium: { iaas: 10, paas: 18, saas: 5, reason: 'Configuration-level control without raw server ownership matches PaaS.' },
      low: { iaas: 2, paas: 10, saas: 20, reason: 'Low control requirements let the provider handle the entire stack via SaaS.' },
    },
  },
  {
    field: 'maintenancePreference',
    label: 'Maintenance Preference',
    rules: {
      'self-managed': { iaas: 20, paas: 6, saas: 1, reason: 'Choosing to self-manage patching, scaling, and runtime matches IaaS.' },
      minimal: { iaas: 5, paas: 20, saas: 10, reason: 'Preferring minimal infrastructure maintenance directly favors PaaS.' },
      none: { iaas: 1, paas: 8, saas: 22, reason: 'Wanting zero maintenance mandates a fully vendor-operated SaaS offering.' },
    },
  },
  {
    field: 'applicationManagement',
    label: 'Application Management',
    rules: {
      'full-custom': { iaas: 20, paas: 14, saas: 2, reason: 'Managing the full custom stack end-to-end favors IaaS or flexible PaaS.' },
      'code-only': { iaas: 5, paas: 22, saas: 4, reason: 'Wanting to manage only code and data is the textbook definition of PaaS.' },
      'vendor-managed': { iaas: 1, paas: 5, saas: 22, reason: 'Delegating application updates and operations to a vendor defines SaaS.' },
    },
  },
];

// Deterministic tie-break order: PaaS -> IaaS -> SaaS
const TIE_BREAK_ORDER = ['paas', 'iaas', 'saas'];

export function recommendServiceModel(input) {
  const rawTotals = { iaas: 0, paas: 0, saas: 0 };
  const ruleBreakdown = [];

  // Calculate theoretical max sum per rule group for clean percentage normalization
  let maxPossibleScore = 0;

  for (const group of SERVICE_WEIGHT_RULES) {
    const choice = input[group.field];
    const score = group.rules[choice];
    rawTotals.iaas += score.iaas;
    rawTotals.paas += score.paas;
    rawTotals.saas += score.saas;

    const groupMax = Math.max(
      ...Object.values(group.rules).flatMap((r) => [r.iaas, r.paas, r.saas])
    );
    maxPossibleScore += groupMax;

    ruleBreakdown.push({
      factor: group.label,
      selectedValue: choice,
      pointsAwarded: { iaas: score.iaas, paas: score.paas, saas: score.saas },
      reason: score.reason,
    });
  }

  const ranked = TIE_BREAK_ORDER.map((id) => ({
    id,
    name: SERVICE_MODEL_PROFILES[id].name,
    rawScore: rawTotals[id],
    normalizedScore: Math.round((rawTotals[id] / maxPossibleScore) * 100),
  })).sort((a, b) => {
    if (b.rawScore !== a.rawScore) return b.rawScore - a.rawScore;
    return TIE_BREAK_ORDER.indexOf(a.id) - TIE_BREAK_ORDER.indexOf(b.id);
  });

  const winner = ranked[0];
  const runnerUp = ranked[1];
  const margin = winner.normalizedScore - runnerUp.normalizedScore;

  const alternatives = ranked.slice(1).map((alt) => {
    const gap = winner.rawScore - alt.rawScore;
    const weakestReasons = ruleBreakdown
      .map((r) => ({
        factor: r.factor,
        deficit: r.pointsAwarded[winner.id] - r.pointsAwarded[alt.id],
        reason: r.reason,
      }))
      .filter((r) => r.deficit > 0)
      .sort((a, b) => b.deficit - a.deficit)
      .slice(0, 2);

    return {
      id: alt.id,
      name: SERVICE_MODEL_PROFILES[alt.id].name,
      fullName: SERVICE_MODEL_PROFILES[alt.id].fullName,
      rawScore: alt.rawScore,
      normalizedScore: alt.normalizedScore,
      scoreGap: gap,
      whyLessSuitable:
        weakestReasons.length > 0
          ? weakestReasons.map((w) => `${w.factor}: ${w.reason}`).join(' ')
          : `${SERVICE_MODEL_PROFILES[alt.id].name} scored ${gap} points lower overall for your selected requirements.`,
    };
  });

  const profile = SERVICE_MODEL_PROFILES[winner.id];

  return {
    type: 'service-model',
    recommended: winner.id,
    recommendedName: profile.name,
    fullName: profile.fullName,
    tagline: profile.tagline,
    confidence: margin >= 18 ? 'High' : margin >= 8 ? 'Moderate' : 'Close Match',
    scoreMargin: margin,
    scores: {
      iaas: ranked.find((r) => r.id === 'iaas').normalizedScore,
      paas: ranked.find((r) => r.id === 'paas').normalizedScore,
      saas: ranked.find((r) => r.id === 'saas').normalizedScore,
    },
    ranking: ranked,
    explanation: `${profile.name} (${profile.fullName}) achieved the highest weighted compatibility score (${winner.normalizedScore}/100, ${winner.rawScore} raw points), outperforming ${runnerUp.name} (${runnerUp.normalizedScore}/100) by ${margin} points based on your application type, control, maintenance, and expertise profile.`,
    advantages: profile.advantages,
    disadvantages: profile.disadvantages,
    examples: profile.examples,
    sharedResponsibility: {
      managedByYou: profile.managedByYou,
      managedByProvider: profile.managedByProvider,
    },
    alternatives,
    ruleBreakdown,
    input,
  };
}

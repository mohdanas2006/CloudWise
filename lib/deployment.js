/**
 * Cloud Deployment Model Recommendation Engine
 * Supports all 4 NIST deployment models: Public, Private, Hybrid, Community.
 * Aligns with Cloud Computing Unit 1. Pure, deterministic, rule-based engine.
 */

export const DEPLOYMENT_MODEL_PROFILES = {
  public: {
    id: 'public',
    name: 'Public Cloud',
    tagline: 'Elastic, cost-efficient shared infrastructure operated by a cloud provider.',
    examples: 'AWS, Microsoft Azure, Google Cloud Platform',
    advantages: [
      'Lowest upfront capital expenditure with pay-as-you-go elasticity.',
      'Instant global scalability for unpredictable traffic spikes.',
      'Provider handles physical security, hardware refreshes, and global availability zones.',
    ],
    disadvantages: [
      'Multi-tenant shared infrastructure offers less direct hardware isolation.',
      'Strict data sovereignty or specialized regulatory mandates may require extra controls.',
      'Variable egress fees if large volumes of data leave the provider network.',
    ],
  },
  private: {
    id: 'private',
    name: 'Private Cloud',
    tagline: 'Dedicated single-tenant cloud infrastructure for strict security & control.',
    examples: 'OpenStack, VMware vSphere Private Cloud, Dedicated Hosting',
    advantages: [
      'Maximum data isolation, customization, and regulatory auditability.',
      'Predictable performance without noisy-neighbor contention.',
      'Tailored security policies for highly sensitive enterprise or defense data.',
    ],
    disadvantages: [
      'Highest total cost of ownership (hardware, facilities, and dedicated ops team).',
      'Slower elastic scaling compared to hyperscale public cloud pools.',
      'Ongoing maintenance and capacity planning fall on your organization.',
    ],
  },
  hybrid: {
    id: 'hybrid',
    name: 'Hybrid Cloud',
    tagline: 'Combines private infrastructure with public cloud burst elasticity.',
    examples: 'AWS Outposts, Azure Arc, Google Anthos + On-Premises',
    advantages: [
      'Keeps regulated or core data private while bursting web traffic to the public cloud.',
      'Enables gradual cloud migration without risky lift-and-shift rewrites.',
      'Balances security compliance with cost-efficient peak scalability.',
    ],
    disadvantages: [
      'Higher architectural complexity across networking, IAM, and observability.',
      'Requires encrypted interconnect/VPN links with potential egress overhead.',
      'Governance and patching span two separate operational environments.',
    ],
  },
  community: {
    id: 'community',
    name: 'Community Cloud',
    tagline: 'Shared cloud dedicated to organizations with common compliance & mission goals.',
    examples: 'Academic research clouds, GovCloud consortia, Healthcare exchange clouds',
    advantages: [
      'Shared infrastructure costs among peer institutions with similar compliance requirements.',
      'Tailored governance, security standards, and data-sharing workflows.',
      'Better isolation than general public multi-tenancy at lower cost than private cloud.',
    ],
    disadvantages: [
      'Fixed capacity shared among member organizations can limit sudden global bursts.',
      'Requires multi-party governance agreements and shared policy enforcement.',
      'Fewer turnkey services than major commercial public cloud ecosystems.',
    ],
  },
};

export const DEPLOYMENT_WEIGHT_RULES = [
  {
    field: 'securityRequirement',
    label: 'Security & Compliance',
    rules: {
      critical: { public: 2, private: 26, hybrid: 18, community: 12, reason: 'Critical regulatory or classified workloads demand single-tenant isolation (Private or Hybrid).' },
      high: { public: 8, private: 18, hybrid: 22, community: 16, reason: 'High security with operational agility favors Hybrid or Private architectures.' },
      standard: { public: 24, private: 6, hybrid: 12, community: 10, reason: 'Standard commercial security is robustly covered by modern Public Cloud controls.' },
      collaborative: { public: 8, private: 8, hybrid: 12, community: 24, reason: 'Shared compliance across peer organizations is the core purpose of Community Cloud.' },
    },
  },
  {
    field: 'budget',
    label: 'Budget Profile',
    rules: {
      low: { public: 22, private: 2, hybrid: 8, community: 12, reason: 'Limited budgets strongly favor zero-CapEx Public Cloud or cost-shared Community Cloud.' },
      medium: { public: 14, private: 8, hybrid: 18, community: 15, reason: 'Medium budgets comfortably support Public, Community, or targeted Hybrid deployments.' },
      high: { public: 10, private: 20, hybrid: 16, community: 10, reason: 'High budgets can absorb the capital and operations cost of dedicated Private Cloud.' },
    },
  },
  {
    field: 'scalabilityRequirement',
    label: 'Scalability Demand',
    rules: {
      'elastic-high': { public: 24, private: 4, hybrid: 18, community: 8, reason: 'High elastic burst demand requires Public Cloud capacity or Hybrid cloud bursting.' },
      moderate: { public: 14, private: 12, hybrid: 16, community: 14, reason: 'Moderate growth can be served reliably by any model, with Hybrid balancing flexibility.' },
      predictable: { public: 8, private: 20, hybrid: 12, community: 16, reason: 'Steady, predictable workloads utilize dedicated Private or Community capacity efficiently.' },
    },
  },
  {
    field: 'organizationType',
    label: 'Organization Type',
    rules: {
      'startup-sme': { public: 24, private: 2, hybrid: 8, community: 6, reason: 'Startups and SMEs maximize speed and runway by avoiding hardware ownership on Public Cloud.' },
      enterprise: { public: 10, private: 16, hybrid: 24, community: 6, reason: 'Enterprises often run core ERPs privately while scaling digital apps on Public/Hybrid.' },
      'government-healthcare': { public: 4, private: 20, hybrid: 16, community: 22, reason: 'Government and healthcare sectors frequently leverage Community or Private clouds for compliance.' },
      'academic-consortium': { public: 10, private: 8, hybrid: 10, community: 26, reason: 'Universities and research consortia naturally share resources via a Community Cloud.' },
    },
  },
  {
    field: 'controlRequirement',
    label: 'Control Requirement',
    rules: {
      'full-dedicated': { public: 2, private: 24, hybrid: 15, community: 10, reason: 'Full physical and logical hardware control mandates Private Cloud ownership.' },
      balanced: { public: 10, private: 12, hybrid: 22, community: 16, reason: 'Balanced control lets sensitive tiers stay private while modern services run in the cloud.' },
      'low-managed': { public: 24, private: 4, hybrid: 10, community: 10, reason: 'Low infrastructure control needs let teams offload operations to Public Cloud.' },
    },
  },
];

const TIE_BREAK_ORDER = ['public', 'hybrid', 'private', 'community'];

export function recommendDeploymentModel(input) {
  const rawTotals = { public: 0, private: 0, hybrid: 0, community: 0 };
  const ruleBreakdown = [];
  let maxPossibleScore = 0;

  for (const group of DEPLOYMENT_WEIGHT_RULES) {
    const choice = input[group.field];
    const score = group.rules[choice];
    for (const model of TIE_BREAK_ORDER) {
      rawTotals[model] += score[model];
    }

    const groupMax = Math.max(
      ...Object.values(group.rules).flatMap((r) => [r.public, r.private, r.hybrid, r.community])
    );
    maxPossibleScore += groupMax;

    ruleBreakdown.push({
      factor: group.label,
      selectedValue: choice,
      pointsAwarded: { ...score },
      reason: score.reason,
    });
  }

  const ranked = TIE_BREAK_ORDER.map((id) => ({
    id,
    name: DEPLOYMENT_MODEL_PROFILES[id].name,
    rawScore: rawTotals[id],
    normalizedScore: Math.round((rawTotals[id] / maxPossibleScore) * 100),
  })).sort((a, b) => {
    if (b.rawScore !== a.rawScore) return b.rawScore - a.rawScore;
    return TIE_BREAK_ORDER.indexOf(a.id) - TIE_BREAK_ORDER.indexOf(b.id);
  });

  const winner = ranked[0];
  const runnerUp = ranked[1];
  const margin = winner.normalizedScore - runnerUp.normalizedScore;
  const profile = DEPLOYMENT_MODEL_PROFILES[winner.id];

  const alternatives = ranked.slice(1).map((alt) => {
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
      name: DEPLOYMENT_MODEL_PROFILES[alt.id].name,
      normalizedScore: alt.normalizedScore,
      rawScore: alt.rawScore,
      scoreGap: winner.rawScore - alt.rawScore,
      whyLessSuitable:
        weakestReasons.length > 0
          ? weakestReasons.map((w) => `${w.factor}: ${w.reason}`).join(' ')
          : `${DEPLOYMENT_MODEL_PROFILES[alt.id].name} scored lower overall for your selected constraints.`,
    };
  });

  return {
    type: 'deployment-model',
    recommended: winner.id,
    recommendedName: profile.name,
    tagline: profile.tagline,
    confidence: margin >= 16 ? 'High' : margin >= 8 ? 'Moderate' : 'Close Match',
    scoreMargin: margin,
    scores: {
      public: ranked.find((r) => r.id === 'public').normalizedScore,
      private: ranked.find((r) => r.id === 'private').normalizedScore,
      hybrid: ranked.find((r) => r.id === 'hybrid').normalizedScore,
      community: ranked.find((r) => r.id === 'community').normalizedScore,
    },
    ranking: ranked,
    explanation: `${profile.name} achieved the highest weighted compatibility score (${winner.normalizedScore}/100, ${winner.rawScore} raw points), ahead of ${runnerUp.name} (${runnerUp.normalizedScore}/100) by ${margin} points based on security, budget, scalability, organization type, and control.`,
    advantages: profile.advantages,
    disadvantages: profile.disadvantages,
    examples: profile.examples,
    alternatives,
    ruleBreakdown,
    input,
  };
}

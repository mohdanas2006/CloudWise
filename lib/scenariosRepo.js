import crypto from 'node:crypto';
import { getPool, ensureSchema } from './db.js';
import { estimateWorkloadCosts } from './pricing.js';
import { PERSONAL_VARIANT } from '../config/personalVariant.js';
import { isValidUuid } from './validation.js';

function mapRow(row) {
  if (!row) return null;
  return {
    id: row.id,
    name: row.name,
    description: row.description || '',
    variantId: row.variant_id,
    workload: row.workload,
    estimate: row.estimate,
    createdAt: row.created_at instanceof Date ? row.created_at.toISOString() : row.created_at,
    shareUrl: `/scenario/${row.id}`,
  };
}

/**
 * Factory creating scenario persistence operations backed by PostgreSQL.
 * Accepts an optional injected `db` client for automated unit testing.
 */
export function createScenariosRepository(dbProvider = null) {
  async function resolveDb() {
    const db = dbProvider ? await dbProvider() : getPool();
    await ensureSchema(db);
    return db;
  }

  return {
    async createScenario(validatedWorkload) {
      const db = await resolveDb();
      const id = crypto.randomUUID();
      const estimate = estimateWorkloadCosts(validatedWorkload);
      const variantId = PERSONAL_VARIANT.student.variantId;

      const { rows } = await db.query(
        `INSERT INTO saved_scenarios (id, name, description, variant_id, workload, estimate)
         VALUES ($1, $2, $3, $4, $5::jsonb, $6::jsonb)
         RETURNING id, name, description, variant_id, workload, estimate, created_at`,
        [
          id,
          validatedWorkload.name,
          validatedWorkload.description || '',
          variantId,
          JSON.stringify(validatedWorkload),
          JSON.stringify(estimate),
        ]
      );

      return mapRow(rows[0]);
    },

    async listScenarios(limit = 50) {
      const db = await resolveDb();
      const safeLimit = Math.min(Math.max(Number(limit) || 50, 1), 100);
      const { rows } = await db.query(
        `SELECT id, name, description, variant_id, workload, estimate, created_at
         FROM saved_scenarios
         ORDER BY created_at DESC
         LIMIT $1`,
        [safeLimit]
      );
      return rows.map(mapRow);
    },

    async getScenarioById(id) {
      if (!isValidUuid(id)) {
        return null;
      }
      const db = await resolveDb();
      const { rows } = await db.query(
        `SELECT id, name, description, variant_id, workload, estimate, created_at
         FROM saved_scenarios
         WHERE id = $1`,
        [id]
      );
      return rows[0] ? mapRow(rows[0]) : null;
    },

    async deleteScenarioById(id) {
      if (!isValidUuid(id)) {
        return false;
      }
      const db = await resolveDb();
      const result = await db.query(
        `DELETE FROM saved_scenarios WHERE id = $1`,
        [id]
      );
      return result.rowCount > 0;
    },
  };
}

export const scenariosRepo = createScenariosRepository();

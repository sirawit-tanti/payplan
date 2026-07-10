import { db } from '../db/database';
import type { BaseEntity } from '../types/models';
import { createId, nowIso } from '../utils/id';

export function withCreateMeta<T extends Omit<BaseEntity, 'id' | 'createdAt' | 'updatedAt'>>(data: T): T & BaseEntity {
  const now = nowIso();
  return { ...data, id: createId(), createdAt: now, updatedAt: now };
}

export function withUpdateMeta<T extends Partial<BaseEntity>>(data: T): T & { updatedAt: string } {
  return { ...data, updatedAt: nowIso() };
}

export async function deleteTransaction(id: string): Promise<void> { await db.transactions.delete(id); }
export async function deleteRecurringRule(id: string): Promise<void> {
  await db.transaction('rw', db.recurringRules, db.recurringOccurrences, async () => {
    await db.recurringRules.delete(id);
    await db.recurringOccurrences.where('recurringRuleId').equals(id).delete();
  });
}
export async function deleteInstallmentPlan(id: string): Promise<void> {
  await db.transaction('rw', db.installmentPlans, db.installmentSchedules, async () => {
    await db.installmentPlans.delete(id);
    await db.installmentSchedules.where('installmentPlanId').equals(id).delete();
  });
}

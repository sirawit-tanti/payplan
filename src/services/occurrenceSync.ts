import { db } from '../db/database';
import type { MonthKey } from '../types/models';
import { createRecurringOccurrence, recurringRuleOccursInMonth } from './recurringService';

export async function ensureRecurringOccurrences(monthKeys: MonthKey[]): Promise<void> {
  const rules = await db.recurringRules.filter((item) => item.isActive).toArray();
  const existing = await db.recurringOccurrences.where('monthKey').anyOf(monthKeys).toArray();
  const keys = new Set(existing.map((item) => `${item.recurringRuleId}:${item.monthKey}`));
  const additions = rules.flatMap((rule) => monthKeys
    .filter((monthKey) => recurringRuleOccursInMonth(rule, monthKey) && !keys.has(`${rule.id}:${monthKey}`))
    .map((monthKey) => createRecurringOccurrence(rule, monthKey)));
  if (additions.length > 0) await db.recurringOccurrences.bulkAdd(additions);
}

import { useEffect } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../db/database';
import type { MonthKey } from '../types/models';
import { ensureRecurringOccurrences } from '../services/occurrenceSync';

export function useMonthData(monthKey: MonthKey) {
  useEffect(() => { void ensureRecurringOccurrences([monthKey]); }, [monthKey]);
  const transactions = useLiveQuery(() => db.transactions.toArray(), [], []);
  const occurrences = useLiveQuery(() => db.recurringOccurrences.where('monthKey').equals(monthKey).toArray(), [monthKey], []);
  const schedules = useLiveQuery(() => db.installmentSchedules.where('monthKey').equals(monthKey).toArray(), [monthKey], []);
  const plans = useLiveQuery(() => db.installmentPlans.toArray(), [], []);
  const rules = useLiveQuery(() => db.recurringRules.toArray(), [], []);
  const cards = useLiveQuery(() => db.creditCards.toArray(), [], []);
  const categories = useLiveQuery(() => db.categories.toArray(), [], []);
  const accounts = useLiveQuery(() => db.accounts.toArray(), [], []);
  return { transactions, occurrences, schedules, plans, rules, cards, categories, accounts };
}

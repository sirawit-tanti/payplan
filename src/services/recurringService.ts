import type { MonthKey, RecurrenceFrequency, RecurringOccurrence, RecurringRule } from '../types/models';
import { clampDayInMonth, isMonthWithin, monthKeyToDate, toMonthKey } from '../utils/date';
import { createId, nowIso } from '../utils/id';
import { differenceInCalendarMonths, parseISO, startOfMonth } from 'date-fns';

export function recurrenceInterval(frequency: RecurrenceFrequency): number {
  return { MONTHLY: 1, EVERY_2_MONTHS: 2, EVERY_3_MONTHS: 3, EVERY_6_MONTHS: 6, YEARLY: 12 }[frequency];
}

export function recurringRuleOccursInMonth(rule: RecurringRule, monthKey: MonthKey): boolean {
  if (!rule.isActive || !isMonthWithin(monthKey, rule.startDate, rule.endDate)) return false;
  const offset = differenceInCalendarMonths(startOfMonth(monthKeyToDate(monthKey)), startOfMonth(parseISO(rule.startDate)));
  return offset >= 0 && offset % recurrenceInterval(rule.frequency) === 0;
}

export function createRecurringOccurrence(rule: RecurringRule, monthKey: MonthKey): RecurringOccurrence {
  if (!recurringRuleOccursInMonth(rule, monthKey)) throw new Error('รายการประจำนี้ไม่เกิดในเดือนที่เลือก');
  const now = nowIso();
  return {
    id: createId(), recurringRuleId: rule.id, monthKey,
    dueDate: clampDayInMonth(monthKey, rule.dayOfMonth),
    plannedAmountCents: rule.estimatedAmountCents,
    type: rule.type, categoryId: rule.categoryId, paymentMethod: rule.paymentMethod,
    accountId: rule.accountId, creditCardId: rule.creditCardId,
    status: rule.type === 'INCOME' ? 'PLANNED' : 'PENDING', notes: rule.notes,
    createdAt: now, updatedAt: now
  };
}

export function monthKeyFromRuleStart(rule: RecurringRule): MonthKey {
  return toMonthKey(parseISO(rule.startDate));
}

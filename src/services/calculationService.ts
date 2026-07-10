import type {
  CreditCard,
  CreditCardStatementSummary,
  InstallmentPlan,
  InstallmentSchedule,
  MonthKey,
  MonthlySummary,
  RecurringOccurrence,
  Transaction
} from '../types/models';
import { calculateDueDate, isDateOverdue } from '../utils/date';

const excludedStatuses = new Set(['SKIPPED', 'CANCELLED']);

function effectiveOccurrenceAmount(item: RecurringOccurrence): number {
  return item.actualAmountCents ?? item.plannedAmountCents;
}

function transactionMatchesMonth(item: Transaction, monthKey: MonthKey, view: 'PAYMENT_MONTH' | 'PURCHASE_MONTH'): boolean {
  if (item.paymentMethod !== 'CREDIT_CARD') return item.monthKey === monthKey;
  return view === 'PAYMENT_MONTH' ? (item.paymentMonth ?? item.monthKey) === monthKey : item.monthKey === monthKey;
}

export function calculateCreditCardStatement(
  card: CreditCard,
  statementMonth: MonthKey,
  transactions: Transaction[],
  recurringOccurrences: RecurringOccurrence[],
  schedules: InstallmentSchedule[],
  plans: InstallmentPlan[]
): CreditCardStatementSummary {
  const fullPaymentCents = transactions
    .filter((item) => item.creditCardId === card.id && item.type === 'EXPENSE' && item.billingMonth === statementMonth && !excludedStatuses.has(item.status))
    .reduce((sum, item) => sum + item.amountCents, 0);
  const recurringCents = recurringOccurrences
    .filter((item) => item.creditCardId === card.id && item.monthKey === statementMonth && item.type === 'EXPENSE' && !excludedStatuses.has(item.status))
    .reduce((sum, item) => sum + effectiveOccurrenceAmount(item), 0);
  const cardPlanIds = new Set(plans.filter((plan) => plan.creditCardId === card.id).map((plan) => plan.id));
  const installmentCents = schedules
    .filter((item) => cardPlanIds.has(item.installmentPlanId) && item.monthKey === statementMonth && !['SKIPPED'].includes(item.status))
    .reduce((sum, item) => sum + item.amountCents, 0);
  return {
    creditCardId: card.id,
    statementMonth,
    dueDate: calculateDueDate(statementMonth, card.dueDay, card.dueMonthOffset),
    fullPaymentCents,
    recurringCents,
    installmentCents,
    totalCents: fullPaymentCents + recurringCents + installmentCents
  };
}

export function calculateMonthlySummary(
  monthKey: MonthKey,
  transactions: Transaction[],
  recurringOccurrences: RecurringOccurrence[],
  schedules: InstallmentSchedule[],
  view: 'PAYMENT_MONTH' | 'PURCHASE_MONTH' = 'PAYMENT_MONTH'
): MonthlySummary {
  const monthlyTransactions = transactions.filter((item) => transactionMatchesMonth(item, monthKey, view) && !excludedStatuses.has(item.status));
  const monthlyOccurrences = recurringOccurrences.filter((item) => item.monthKey === monthKey && !excludedStatuses.has(item.status));
  const monthlySchedules = schedules.filter((item) => item.monthKey === monthKey && item.status !== 'SKIPPED');

  const incomeCents = monthlyTransactions.filter((item) => item.type === 'INCOME').reduce((sum, item) => sum + item.amountCents, 0)
    + monthlyOccurrences.filter((item) => item.type === 'INCOME').reduce((sum, item) => sum + effectiveOccurrenceAmount(item), 0);

  const recurringCents = monthlyOccurrences.filter((item) => item.type === 'EXPENSE').reduce((sum, item) => sum + effectiveOccurrenceAmount(item), 0);
  const generalExpenseCents = monthlyTransactions.filter((item) => item.type === 'EXPENSE' && item.paymentMethod !== 'CREDIT_CARD').reduce((sum, item) => sum + item.amountCents, 0);
  const creditCardFullCents = monthlyTransactions.filter((item) => item.type === 'EXPENSE' && item.paymentMethod === 'CREDIT_CARD').reduce((sum, item) => sum + item.amountCents, 0);
  const installmentCents = monthlySchedules.reduce((sum, item) => sum + item.amountCents, 0);
  const savingCents = monthlyTransactions.filter((item) => item.type === 'SAVING').reduce((sum, item) => sum + item.amountCents, 0)
    + monthlyOccurrences.filter((item) => item.type === 'SAVING').reduce((sum, item) => sum + effectiveOccurrenceAmount(item), 0);
  const investmentCents = monthlyTransactions.filter((item) => item.type === 'INVESTMENT').reduce((sum, item) => sum + item.amountCents, 0)
    + monthlyOccurrences.filter((item) => item.type === 'INVESTMENT').reduce((sum, item) => sum + effectiveOccurrenceAmount(item), 0);

  const totalObligationCents = recurringCents + generalExpenseCents + creditCardFullCents + installmentCents + savingCents + investmentCents;
  const unpaidStatuses = new Set(['PLANNED', 'PENDING', 'PARTIAL', 'OVERDUE']);
  const unpaidCount = monthlyTransactions.filter((item) => unpaidStatuses.has(item.status)).length
    + monthlyOccurrences.filter((item) => unpaidStatuses.has(item.status)).length
    + monthlySchedules.filter((item) => item.status !== 'PAID' && item.status !== 'SKIPPED').length;

  return { monthKey, incomeCents, recurringCents, generalExpenseCents, creditCardFullCents, installmentCents, savingCents, investmentCents, totalObligationCents, remainingCents: incomeCents - totalObligationCents, unpaidCount };
}

export function calculateForecast(
  months: MonthKey[],
  transactions: Transaction[],
  recurringOccurrences: RecurringOccurrence[],
  schedules: InstallmentSchedule[],
  view: 'PAYMENT_MONTH' | 'PURCHASE_MONTH' = 'PAYMENT_MONTH'
): MonthlySummary[] {
  return months.map((month) => calculateMonthlySummary(month, transactions, recurringOccurrences, schedules, view));
}

export function countOverdueItems(transactions: Transaction[], occurrences: RecurringOccurrence[]): number {
  return transactions.filter((item) => isDateOverdue(item.date, item.status)).length
    + occurrences.filter((item) => isDateOverdue(item.dueDate, item.status)).length;
}

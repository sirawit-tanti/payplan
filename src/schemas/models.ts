import { z } from 'zod';

const id = z.string().uuid();
const date = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);
const monthKey = z.string().regex(/^\d{4}-\d{2}$/);
const dateTime = z.string().datetime();
const cents = z.number().int().nonnegative();
const base = { id, createdAt: dateTime, updatedAt: dateTime };

export const settingsSchema = z.object({
  ...base,
  id: z.literal('app-settings'),
  ownerName: z.string().min(1), currency: z.literal('THB'),
  dateFormat: z.enum(['TH_SHORT', 'TH_LONG']), forecastStartMonth: monthKey,
  forecastMonths: z.union([z.literal(12), z.literal(24)]),
  themeMode: z.enum(['SYSTEM', 'LIGHT', 'DARK']), hideAmounts: z.boolean(),
  backupReminderDays: z.number().int().min(1).max(365), lastBackupAt: dateTime.optional(),
  persistentStorageGranted: z.boolean().optional(), calculationView: z.enum(['PAYMENT_MONTH', 'PURCHASE_MONTH']),
  appVersion: z.string()
});

export const accountSchema = z.object({
  ...base, name: z.string().min(1), type: z.enum(['CASH', 'BANK', 'EWALLET']), bank: z.string().optional(),
  initialBalanceCents: z.number().int(), isActive: z.boolean(), notes: z.string().optional()
});

export const categorySchema = z.object({
  ...base, name: z.string().min(1), icon: z.string().min(1), color: z.string().min(1), isActive: z.boolean(),
  appliesTo: z.array(z.enum(['INCOME', 'EXPENSE', 'SAVING', 'INVESTMENT'])).min(1)
});

export const creditCardSchema = z.object({
  ...base, name: z.string().min(1), issuer: z.string().min(1), last4: z.string().regex(/^\d{4}$/), limitCents: cents,
  statementDay: z.number().int().min(1).max(31), dueDay: z.number().int().min(1).max(31), dueMonthOffset: z.union([z.literal(0), z.literal(1)]),
  color: z.string().min(1), isActive: z.boolean(), notes: z.string().optional()
});

export const transactionSchema = z.object({
  ...base, name: z.string().min(1), type: z.enum(['INCOME', 'EXPENSE', 'SAVING', 'INVESTMENT']), amountCents: cents,
  date, monthKey, billingMonth: monthKey.optional(), paymentMonth: monthKey.optional(), categoryId: id.optional(),
  paymentMethod: z.enum(['CASH', 'BANK', 'EWALLET', 'CREDIT_CARD']), accountId: id.optional(), creditCardId: id.optional(),
  status: z.enum(['PLANNED', 'PENDING', 'PAID', 'PARTIAL', 'OVERDUE', 'SKIPPED', 'CANCELLED']),
  necessity: z.enum(['ESSENTIAL', 'SHOULD_PAY', 'REDUCIBLE', 'NON_ESSENTIAL']), merchant: z.string().optional(), notes: z.string().optional(), recurringOccurrenceId: id.optional()
});

export const recurringRuleSchema = z.object({
  ...base, name: z.string().min(1), type: z.enum(['INCOME', 'EXPENSE', 'SAVING', 'INVESTMENT']), estimatedAmountCents: cents,
  dayOfMonth: z.number().int().min(1).max(31), startDate: date, endDate: date.optional(),
  frequency: z.enum(['MONTHLY', 'EVERY_2_MONTHS', 'EVERY_3_MONTHS', 'EVERY_6_MONTHS', 'YEARLY']), categoryId: id.optional(),
  paymentMethod: z.enum(['CASH', 'BANK', 'EWALLET', 'CREDIT_CARD']), accountId: id.optional(), creditCardId: id.optional(), isActive: z.boolean(),
  necessity: z.enum(['ESSENTIAL', 'SHOULD_PAY', 'REDUCIBLE', 'NON_ESSENTIAL']), notes: z.string().optional()
});

export const recurringOccurrenceSchema = z.object({
  ...base, recurringRuleId: id, monthKey, dueDate: date, plannedAmountCents: cents, actualAmountCents: cents.optional(),
  type: z.enum(['INCOME', 'EXPENSE', 'SAVING', 'INVESTMENT']), categoryId: id.optional(), paymentMethod: z.enum(['CASH', 'BANK', 'EWALLET', 'CREDIT_CARD']),
  accountId: id.optional(), creditCardId: id.optional(), status: z.enum(['PLANNED', 'PENDING', 'PAID', 'PARTIAL', 'OVERDUE', 'SKIPPED', 'CANCELLED']),
  paidAt: date.optional(), notes: z.string().optional()
});

export const installmentPlanSchema = z.object({
  ...base, name: z.string().min(1), fullPriceCents: cents, financedAmountCents: cents, downPaymentCents: cents, purchaseDate: date,
  creditCardId: id, categoryId: id.optional(), totalInstallments: z.number().int().min(1).max(120), standardInstallmentCents: cents,
  startMonth: monthKey, endMonth: monthKey, interestCents: cents, feeCents: cents, status: z.enum(['ACTIVE', 'COMPLETED', 'CANCELLED']), notes: z.string().optional()
});

export const installmentScheduleSchema = z.object({
  ...base, installmentPlanId: id, installmentNumber: z.number().int().min(1), monthKey, amountCents: cents,
  status: z.enum(['PENDING', 'PAID', 'PARTIAL', 'OVERDUE', 'SKIPPED']), paidAt: date.optional(), notes: z.string().optional()
});

export const statementPaymentSchema = z.object({
  ...base, creditCardId: id, statementMonth: monthKey, dueDate: date, amountCents: cents, paidAmountCents: cents,
  status: z.enum(['WAITING_STATEMENT', 'PENDING', 'PAID', 'PARTIAL', 'OVERDUE']), paidAt: date.optional(), accountId: id.optional(), notes: z.string().optional()
});

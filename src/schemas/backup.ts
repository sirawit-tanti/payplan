import { z } from 'zod';
import {
  accountSchema, categorySchema, creditCardSchema, installmentPlanSchema, installmentScheduleSchema,
  recurringOccurrenceSchema, recurringRuleSchema, settingsSchema, statementPaymentSchema, transactionSchema
} from './models';

export const backupSchema = z.object({
  backupVersion: z.literal(1),
  appVersion: z.string(),
  exportedAt: z.string().datetime(),
  settings: z.array(settingsSchema),
  accounts: z.array(accountSchema),
  creditCards: z.array(creditCardSchema),
  categories: z.array(categorySchema),
  transactions: z.array(transactionSchema),
  recurringRules: z.array(recurringRuleSchema),
  recurringOccurrences: z.array(recurringOccurrenceSchema),
  installmentPlans: z.array(installmentPlanSchema),
  installmentSchedules: z.array(installmentScheduleSchema),
  statementPayments: z.array(statementPaymentSchema)
});

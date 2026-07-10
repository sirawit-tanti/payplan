import Dexie, { type EntityTable } from 'dexie';
import type {
  Account,
  AppSettings,
  Category,
  CreditCard,
  InstallmentPlan,
  InstallmentSchedule,
  RecurringOccurrence,
  RecurringRule,
  StatementPayment,
  Transaction
} from '../types/models';

export class PayPlanDatabase extends Dexie {
  settings!: EntityTable<AppSettings, 'id'>;
  accounts!: EntityTable<Account, 'id'>;
  creditCards!: EntityTable<CreditCard, 'id'>;
  categories!: EntityTable<Category, 'id'>;
  transactions!: EntityTable<Transaction, 'id'>;
  recurringRules!: EntityTable<RecurringRule, 'id'>;
  recurringOccurrences!: EntityTable<RecurringOccurrence, 'id'>;
  installmentPlans!: EntityTable<InstallmentPlan, 'id'>;
  installmentSchedules!: EntityTable<InstallmentSchedule, 'id'>;
  statementPayments!: EntityTable<StatementPayment, 'id'>;

  constructor() {
    super('payplan-db');
    this.version(1).stores({
      settings: 'id, updatedAt',
      accounts: 'id, type, isActive, updatedAt',
      creditCards: 'id, issuer, isActive, updatedAt',
      categories: 'id, name, isActive, updatedAt',
      transactions: 'id, monthKey, paymentMonth, billingMonth, type, status, categoryId, accountId, creditCardId, recurringOccurrenceId, updatedAt',
      recurringRules: 'id, type, frequency, isActive, categoryId, creditCardId, updatedAt',
      recurringOccurrences: 'id, &[recurringRuleId+monthKey], recurringRuleId, monthKey, status, creditCardId, updatedAt',
      installmentPlans: 'id, creditCardId, status, startMonth, endMonth, updatedAt',
      installmentSchedules: 'id, &[installmentPlanId+installmentNumber], installmentPlanId, monthKey, status, updatedAt',
      statementPayments: 'id, &[creditCardId+statementMonth], creditCardId, statementMonth, status, updatedAt'
    });
  }
}

export const db = new PayPlanDatabase();

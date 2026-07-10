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
} from './models';

export interface PayPlanBackup {
  backupVersion: 1;
  appVersion: string;
  exportedAt: string;
  settings: AppSettings[];
  accounts: Account[];
  creditCards: CreditCard[];
  categories: Category[];
  transactions: Transaction[];
  recurringRules: RecurringRule[];
  recurringOccurrences: RecurringOccurrence[];
  installmentPlans: InstallmentPlan[];
  installmentSchedules: InstallmentSchedule[];
  statementPayments: StatementPayment[];
}

export type ImportMode = 'MERGE' | 'REPLACE';

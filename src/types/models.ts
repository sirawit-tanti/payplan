export type MonthKey = `${number}-${string}`;
export type ISODate = string;
export type ISODateTime = string;

export interface BaseEntity {
  id: string;
  createdAt: ISODateTime;
  updatedAt: ISODateTime;
}

export type TransactionType = 'INCOME' | 'EXPENSE' | 'SAVING' | 'INVESTMENT';
export type PaymentMethod = 'CASH' | 'BANK' | 'EWALLET' | 'CREDIT_CARD';
export type TransactionStatus = 'PLANNED' | 'PENDING' | 'PAID' | 'PARTIAL' | 'OVERDUE' | 'SKIPPED' | 'CANCELLED';
export type NecessityLevel = 'ESSENTIAL' | 'SHOULD_PAY' | 'REDUCIBLE' | 'NON_ESSENTIAL';
export type AccountType = 'CASH' | 'BANK' | 'EWALLET';
export type RecurrenceFrequency = 'MONTHLY' | 'EVERY_2_MONTHS' | 'EVERY_3_MONTHS' | 'EVERY_6_MONTHS' | 'YEARLY';
export type InstallmentStatus = 'ACTIVE' | 'COMPLETED' | 'CANCELLED';
export type InstallmentScheduleStatus = 'PENDING' | 'PAID' | 'PARTIAL' | 'OVERDUE' | 'SKIPPED';
export type StatementStatus = 'WAITING_STATEMENT' | 'PENDING' | 'PAID' | 'PARTIAL' | 'OVERDUE';
export type CalculationView = 'PAYMENT_MONTH' | 'PURCHASE_MONTH';

export interface AppSettings extends BaseEntity {
  ownerName: string;
  currency: 'THB';
  dateFormat: 'TH_SHORT' | 'TH_LONG';
  forecastStartMonth: MonthKey;
  forecastMonths: 12 | 24;
  themeMode: 'SYSTEM' | 'LIGHT' | 'DARK';
  hideAmounts: boolean;
  backupReminderDays: number;
  lastBackupAt?: ISODateTime;
  persistentStorageGranted?: boolean;
  calculationView: CalculationView;
  appVersion: string;
}

export interface Account extends BaseEntity {
  name: string;
  type: AccountType;
  bank?: string;
  initialBalanceCents: number;
  isActive: boolean;
  notes?: string;
}

export interface Category extends BaseEntity {
  name: string;
  icon: string;
  color: string;
  isActive: boolean;
  appliesTo: TransactionType[];
}

export interface CreditCard extends BaseEntity {
  name: string;
  issuer: string;
  last4: string;
  limitCents: number;
  statementDay: number;
  dueDay: number;
  dueMonthOffset: 0 | 1;
  color: string;
  isActive: boolean;
  notes?: string;
}

export interface Transaction extends BaseEntity {
  name: string;
  type: TransactionType;
  amountCents: number;
  date: ISODate;
  monthKey: MonthKey;
  billingMonth?: MonthKey;
  paymentMonth?: MonthKey;
  categoryId?: string;
  paymentMethod: PaymentMethod;
  accountId?: string;
  creditCardId?: string;
  status: TransactionStatus;
  necessity: NecessityLevel;
  merchant?: string;
  notes?: string;
  recurringOccurrenceId?: string;
}

export interface RecurringRule extends BaseEntity {
  name: string;
  type: TransactionType;
  estimatedAmountCents: number;
  dayOfMonth: number;
  startDate: ISODate;
  endDate?: ISODate;
  frequency: RecurrenceFrequency;
  categoryId?: string;
  paymentMethod: PaymentMethod;
  accountId?: string;
  creditCardId?: string;
  isActive: boolean;
  necessity: NecessityLevel;
  notes?: string;
}

export interface RecurringOccurrence extends BaseEntity {
  recurringRuleId: string;
  monthKey: MonthKey;
  dueDate: ISODate;
  plannedAmountCents: number;
  actualAmountCents?: number;
  type: TransactionType;
  categoryId?: string;
  paymentMethod: PaymentMethod;
  accountId?: string;
  creditCardId?: string;
  status: TransactionStatus;
  paidAt?: ISODate;
  notes?: string;
}

export interface InstallmentPlan extends BaseEntity {
  name: string;
  fullPriceCents: number;
  financedAmountCents: number;
  downPaymentCents: number;
  purchaseDate: ISODate;
  creditCardId: string;
  categoryId?: string;
  totalInstallments: number;
  standardInstallmentCents: number;
  startMonth: MonthKey;
  endMonth: MonthKey;
  interestCents: number;
  feeCents: number;
  status: InstallmentStatus;
  notes?: string;
}

export interface InstallmentSchedule extends BaseEntity {
  installmentPlanId: string;
  installmentNumber: number;
  monthKey: MonthKey;
  amountCents: number;
  status: InstallmentScheduleStatus;
  paidAt?: ISODate;
  notes?: string;
}

export interface StatementPayment extends BaseEntity {
  creditCardId: string;
  statementMonth: MonthKey;
  dueDate: ISODate;
  amountCents: number;
  paidAmountCents: number;
  status: StatementStatus;
  paidAt?: ISODate;
  accountId?: string;
  notes?: string;
}

export interface MonthlySummary {
  monthKey: MonthKey;
  incomeCents: number;
  recurringCents: number;
  generalExpenseCents: number;
  creditCardFullCents: number;
  installmentCents: number;
  savingCents: number;
  investmentCents: number;
  totalObligationCents: number;
  remainingCents: number;
  unpaidCount: number;
}

export interface CreditCardStatementSummary {
  creditCardId: string;
  statementMonth: MonthKey;
  dueDate: ISODate;
  fullPaymentCents: number;
  recurringCents: number;
  installmentCents: number;
  totalCents: number;
}

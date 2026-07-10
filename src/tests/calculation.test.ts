import { describe, expect, it } from 'vitest';
import type { CreditCard, InstallmentPlan, InstallmentSchedule, RecurringOccurrence, Transaction } from '../types/models';
import { calculateCreditCardStatement, calculateForecast, calculateMonthlySummary, countOverdueItems } from '../services/calculationService';

const now = new Date().toISOString();
const card: CreditCard = { id: crypto.randomUUID(), name: 'KBank', issuer: 'KBank', last4: '1234', limitCents: 10000000, statementDay: 20, dueDay: 10, dueMonthOffset: 1, color: '#000', isActive: true, createdAt: now, updatedAt: now };
const tx = (overrides: Partial<Transaction>): Transaction => ({ id: crypto.randomUUID(), name: 'รายการ', type: 'EXPENSE', amountCents: 10000, date: '2026-07-07', monthKey: '2026-07', paymentMethod: 'BANK', status: 'PENDING', necessity: 'ESSENTIAL', createdAt: now, updatedAt: now, ...overrides });
const occurrence = (overrides: Partial<RecurringOccurrence>): RecurringOccurrence => ({ id: crypto.randomUUID(), recurringRuleId: crypto.randomUUID(), monthKey: '2026-07', dueDate: '2026-07-10', plannedAmountCents: 5000, type: 'EXPENSE', paymentMethod: 'BANK', status: 'PENDING', createdAt: now, updatedAt: now, ...overrides });

describe('monthly calculations', () => {
  it('คำนวณรายรับ ภาระ และเงินคงเหลือ', () => {
    const summary = calculateMonthlySummary('2026-07', [tx({ type: 'INCOME', amountCents: 50000 }), tx({ amountCents: 10000 })], [occurrence({ plannedAmountCents: 5000 })], [], 'PAYMENT_MONTH');
    expect(summary.incomeCents).toBe(50000);
    expect(summary.totalObligationCents).toBe(15000);
    expect(summary.remainingCents).toBe(35000);
  });
  it('บัตรเครดิตนับตามเดือนชำระ ไม่ใช่เดือนซื้อ', () => {
    const purchase = tx({ paymentMethod: 'CREDIT_CARD', creditCardId: card.id, billingMonth: '2026-07', paymentMonth: '2026-08' });
    expect(calculateMonthlySummary('2026-07', [purchase], [], [], 'PAYMENT_MONTH').creditCardFullCents).toBe(0);
    expect(calculateMonthlySummary('2026-08', [purchase], [], [], 'PAYMENT_MONTH').creditCardFullCents).toBe(10000);
    expect(calculateMonthlySummary('2026-07', [purchase], [], [], 'PURCHASE_MONTH').creditCardFullCents).toBe(10000);
  });
  it('ไม่รับ statement payment มาคำนวณซ้ำ เพราะสรุปรับเฉพาะต้นทางค่าใช้จ่าย', () => {
    const purchase = tx({ paymentMethod: 'CREDIT_CARD', creditCardId: card.id, paymentMonth: '2026-07' });
    const summary = calculateMonthlySummary('2026-07', [purchase], [], [], 'PAYMENT_MONTH');
    expect(summary.totalObligationCents).toBe(10000);
  });
  it('คำนวณใบแจ้งยอดเฉพาะแผนผ่อนของบัตรนั้น', () => {
    const plan: InstallmentPlan = { id: crypto.randomUUID(), name: 'มือถือ', fullPriceCents: 30000, financedAmountCents: 30000, downPaymentCents: 0, purchaseDate: '2026-07-01', creditCardId: card.id, totalInstallments: 3, standardInstallmentCents: 10000, startMonth: '2026-07', endMonth: '2026-09', interestCents: 0, feeCents: 0, status: 'ACTIVE', createdAt: now, updatedAt: now };
    const schedule: InstallmentSchedule = { id: crypto.randomUUID(), installmentPlanId: plan.id, installmentNumber: 1, monthKey: '2026-07', amountCents: 10000, status: 'PENDING', createdAt: now, updatedAt: now };
    const statement = calculateCreditCardStatement(card, '2026-07', [tx({ paymentMethod: 'CREDIT_CARD', creditCardId: card.id, billingMonth: '2026-07', paymentMonth: '2026-08' })], [occurrence({ paymentMethod: 'CREDIT_CARD', creditCardId: card.id })], [schedule], [plan]);
    expect(statement.fullPaymentCents).toBe(10000);
    expect(statement.recurringCents).toBe(5000);
    expect(statement.installmentCents).toBe(10000);
    expect(statement.totalCents).toBe(25000);
    expect(statement.dueDate).toBe('2026-08-10');
  });
  it('คำนวณ forecast หลายเดือน', () => {
    const result = calculateForecast(['2026-07', '2026-08'], [tx({ type: 'INCOME', amountCents: 50000 }), tx({ paymentMethod: 'CREDIT_CARD', paymentMonth: '2026-08' })], [], [], 'PAYMENT_MONTH');
    expect(result).toHaveLength(2);
    expect(result[1]?.creditCardFullCents).toBe(10000);
  });
  it('ตรวจรายการเกินกำหนดและไม่นับรายการจ่ายแล้ว', () => {
    expect(countOverdueItems([tx({ date: '2020-01-01' }), tx({ date: '2020-01-01', status: 'PAID' })], [occurrence({ dueDate: '2020-01-01' })])).toBe(2);
  });
});

import type { InstallmentSchedule, MonthKey } from '../types/models';
import { addMonthsToKey } from '../utils/date';
import { createId, nowIso } from '../utils/id';

export interface GenerateInstallmentInput {
  installmentPlanId: string;
  totalAmountCents: number;
  totalInstallments: number;
  startMonth: MonthKey;
  customAmountsCents?: number[];
}

export function createInstallmentAmounts(totalAmountCents: number, totalInstallments: number): number[] {
  if (!Number.isInteger(totalAmountCents) || totalAmountCents < 0) throw new Error('ยอดผ่อนต้องเป็นจำนวนเต็มสตางค์และไม่ติดลบ');
  if (!Number.isInteger(totalInstallments) || totalInstallments < 1) throw new Error('จำนวนงวดต้องมากกว่า 0');
  const base = Math.floor(totalAmountCents / totalInstallments);
  const amounts = Array.from({ length: totalInstallments }, () => base);
  amounts[totalInstallments - 1] = totalAmountCents - base * (totalInstallments - 1);
  return amounts;
}

export function generateInstallmentSchedules(input: GenerateInstallmentInput): InstallmentSchedule[] {
  const amounts = input.customAmountsCents ?? createInstallmentAmounts(input.totalAmountCents, input.totalInstallments);
  if (amounts.length !== input.totalInstallments) throw new Error('จำนวนยอดรายงวดไม่ตรงกับจำนวนงวด');
  if (amounts.some((amount) => !Number.isInteger(amount) || amount < 0)) throw new Error('ยอดรายงวดไม่ถูกต้อง');
  if (amounts.reduce((sum, amount) => sum + amount, 0) !== input.totalAmountCents) throw new Error('ยอดรวมรายงวดไม่ตรงกับยอดที่ต้องผ่อน');
  const now = nowIso();
  return amounts.map((amountCents, index) => ({
    id: createId(),
    installmentPlanId: input.installmentPlanId,
    installmentNumber: index + 1,
    monthKey: addMonthsToKey(input.startMonth, index),
    amountCents,
    status: 'PENDING',
    createdAt: now,
    updatedAt: now
  }));
}

export function calculateInstallmentEndMonth(startMonth: MonthKey, totalInstallments: number): MonthKey {
  if (totalInstallments < 1) throw new Error('จำนวนงวดต้องมากกว่า 0');
  return addMonthsToKey(startMonth, totalInstallments - 1);
}

export function calculateInstallmentRemaining(schedules: InstallmentSchedule[]): { paidCents: number; remainingCents: number; paidCount: number; remainingCount: number } {
  const paid = schedules.filter((item) => item.status === 'PAID');
  const active = schedules.filter((item) => item.status !== 'SKIPPED');
  const totalCents = active.reduce((sum, item) => sum + item.amountCents, 0);
  const paidCents = paid.reduce((sum, item) => sum + item.amountCents, 0);
  return { paidCents, remainingCents: totalCents - paidCents, paidCount: paid.length, remainingCount: active.length - paid.length };
}

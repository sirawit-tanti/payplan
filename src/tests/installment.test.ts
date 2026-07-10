import { describe, expect, it } from 'vitest';
import { calculateInstallmentEndMonth, calculateInstallmentRemaining, createInstallmentAmounts, generateInstallmentSchedules } from '../services/installmentService';

describe('installment logic', () => {
  it('กระจายยอดหารไม่ลงตัวและใส่เศษสตางค์ในงวดสุดท้าย', () => {
    expect(createInstallmentAmounts(10000, 3)).toEqual([3333, 3333, 3334]);
  });
  it('สร้างงวดข้ามปีและคำนวณเดือนสิ้นสุด', () => {
    const schedules = generateInstallmentSchedules({ installmentPlanId: crypto.randomUUID(), totalAmountCents: 10001, totalInstallments: 3, startMonth: '2026-12' });
    expect(schedules.map((item) => item.monthKey)).toEqual(['2026-12', '2027-01', '2027-02']);
    expect(schedules.at(-1)?.amountCents).toBe(3335);
    expect(calculateInstallmentEndMonth('2026-12', 3)).toBe('2027-02');
  });
  it('รองรับยอดแต่ละงวดเอง งวดแรกและงวดสุดท้ายต่างกัน', () => {
    const schedules = generateInstallmentSchedules({ installmentPlanId: crypto.randomUUID(), totalAmountCents: 10000, totalInstallments: 3, startMonth: '2026-01', customAmountsCents: [4000, 3000, 3000] });
    expect(schedules.map((item) => item.amountCents)).toEqual([4000, 3000, 3000]);
  });
  it('คำนวณยอดผ่อนคงเหลือ', () => {
    const schedules = generateInstallmentSchedules({ installmentPlanId: crypto.randomUUID(), totalAmountCents: 9000, totalInstallments: 3, startMonth: '2026-01' });
    schedules[0]!.status = 'PAID';
    expect(calculateInstallmentRemaining(schedules)).toEqual({ paidCents: 3000, remainingCents: 6000, paidCount: 1, remainingCount: 2 });
  });
});

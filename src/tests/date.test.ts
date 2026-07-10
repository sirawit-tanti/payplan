import { describe, expect, it } from 'vitest';
import { addMonthsToKey, calculateBillingMonth, calculateDueDate, calculatePaymentMonth, clampDayInMonth } from '../utils/date';

describe('credit-card and month date logic', () => {
  it('ข้ามปีจากธันวาคมไปมกราคม', () => expect(addMonthsToKey('2026-12', 1)).toBe('2027-01'));
  it('ซื้อก่อนและในวันตัดรอบอยู่รอบเดิม', () => {
    expect(calculateBillingMonth('2026-07-07', 20)).toBe('2026-07');
    expect(calculateBillingMonth('2026-07-20', 20)).toBe('2026-07');
  });
  it('ซื้อหลังวันตัดรอบอยู่รอบถัดไป', () => expect(calculateBillingMonth('2026-07-21', 20)).toBe('2026-08'));
  it('คำนวณเดือนชำระข้ามปี', () => expect(calculatePaymentMonth('2026-12', 1)).toBe('2027-01'));
  it('ปรับวันครบกำหนดเมื่อเดือนไม่มีวันที่นั้น', () => {
    expect(calculateDueDate('2026-01', 31, 1)).toBe('2026-02-28');
    expect(calculateDueDate('2028-01', 31, 1)).toBe('2028-02-29');
  });
  it('รองรับวันตัดรอบ 28, 29, 30 และ 31', () => {
    expect(calculateBillingMonth('2026-02-28', 28)).toBe('2026-02');
    expect(calculateBillingMonth('2028-02-29', 29)).toBe('2028-02');
    expect(calculateBillingMonth('2026-04-30', 30)).toBe('2026-04');
    expect(calculateBillingMonth('2026-01-31', 31)).toBe('2026-01');
  });
  it('clamp วันกุมภาพันธ์ปีอธิกสุรทิน', () => expect(clampDayInMonth('2028-02', 31)).toBe('2028-02-29'));
});

import { describe, expect, it } from 'vitest';
import type { RecurringRule } from '../types/models';
import { createRecurringOccurrence, recurringRuleOccursInMonth } from '../services/recurringService';

const baseRule: RecurringRule = {
  id: crypto.randomUUID(), name: 'ค่าใช้จ่าย', type: 'EXPENSE', estimatedAmountCents: 100000, dayOfMonth: 31,
  startDate: '2026-01-01', frequency: 'MONTHLY', paymentMethod: 'BANK', isActive: true, necessity: 'ESSENTIAL',
  createdAt: new Date().toISOString(), updatedAt: new Date().toISOString()
};
describe('recurring occurrence', () => {
  it('สร้างรายการเดือนกุมภาพันธ์และ clamp วันที่ 31', () => {
    const item = createRecurringOccurrence(baseRule, '2026-02');
    expect(item.dueDate).toBe('2026-02-28');
  });
  it('ทุก 3 เดือนเกิดเฉพาะเดือนที่ตรงรอบ', () => {
    const rule = { ...baseRule, frequency: 'EVERY_3_MONTHS' as const };
    expect(recurringRuleOccursInMonth(rule, '2026-04')).toBe(true);
    expect(recurringRuleOccursInMonth(rule, '2026-05')).toBe(false);
  });
  it('ไม่เกิดหลังวันที่สิ้นสุด', () => {
    const rule = { ...baseRule, endDate: '2026-06-30' };
    expect(recurringRuleOccursInMonth(rule, '2026-07')).toBe(false);
  });
});

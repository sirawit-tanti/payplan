import { describe, expect, it } from 'vitest';
import { bahtToSatang, formatMoney, satangToBaht } from '../utils/money';

describe('money utilities', () => {
  it('แปลงบาทเป็นสตางค์โดยไม่เกิด floating point error', () => {
    expect(bahtToSatang(650.78)).toBe(65078);
    expect(bahtToSatang('1,234.56')).toBe(123456);
  });
  it('แปลงสตางค์เป็นบาท', () => expect(satangToBaht(65078)).toBe(650.78));
  it('format เงินไทยและซ่อนยอด', () => {
    expect(formatMoney(65078)).toContain('650.78');
    expect(formatMoney(65078, true)).toBe('••••••');
  });
});

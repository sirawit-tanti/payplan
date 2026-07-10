export function bahtToSatang(value: number | string): number {
  const normalized = typeof value === 'string' ? value.replace(/,/g, '').trim() : value;
  const amount = Number(normalized);
  if (!Number.isFinite(amount)) {
    throw new Error('จำนวนเงินไม่ถูกต้อง');
  }
  return Math.round((amount + Number.EPSILON) * 100);
}

export function satangToBaht(cents: number): number {
  if (!Number.isInteger(cents)) {
    throw new Error('จำนวนสตางค์ต้องเป็นจำนวนเต็ม');
  }
  return cents / 100;
}

export function formatMoney(cents: number, hide = false): string {
  if (hide) return '••••••';
  return new Intl.NumberFormat('th-TH', {
    style: 'currency',
    currency: 'THB',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(satangToBaht(cents));
}

import { addMonths, endOfMonth, format, isAfter, isBefore, isValid, parseISO, setDate, startOfMonth } from 'date-fns';
import { th } from 'date-fns/locale';
import type { ISODate, MonthKey } from '../types/models';

export function toMonthKey(date: Date): MonthKey {
  return format(date, 'yyyy-MM') as MonthKey;
}

export function todayBangkok(): ISODate {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Bangkok', year: 'numeric', month: '2-digit', day: '2-digit'
  }).format(new Date());
}

export function currentMonthKey(): MonthKey {
  return todayBangkok().slice(0, 7) as MonthKey;
}

export function monthKeyToDate(monthKey: MonthKey): Date {
  const date = parseISO(`${monthKey}-01T00:00:00`);
  if (!isValid(date)) throw new Error('เดือนรูปแบบไม่ถูกต้อง');
  return date;
}

export function addMonthsToKey(monthKey: MonthKey, count: number): MonthKey {
  return toMonthKey(addMonths(monthKeyToDate(monthKey), count));
}

export function compareMonthKeys(a: MonthKey, b: MonthKey): number {
  return a.localeCompare(b);
}

export function formatMonthThai(monthKey: MonthKey): string {
  return format(monthKeyToDate(monthKey), 'MMMM yyyy', { locale: th });
}

export function formatDateThai(dateString: string, long = false): string {
  const date = parseISO(dateString);
  return format(date, long ? 'd MMMM yyyy' : 'd MMM yy', { locale: th });
}

export function clampDayInMonth(monthKey: MonthKey, day: number): ISODate {
  const monthStart = startOfMonth(monthKeyToDate(monthKey));
  const maxDay = endOfMonth(monthStart).getDate();
  return format(setDate(monthStart, Math.min(Math.max(day, 1), maxDay)), 'yyyy-MM-dd');
}

export function calculateBillingMonth(purchaseDate: ISODate, statementDay: number): MonthKey {
  const date = parseISO(purchaseDate);
  const purchaseMonth = toMonthKey(date);
  return date.getDate() <= statementDay ? purchaseMonth : addMonthsToKey(purchaseMonth, 1);
}

export function calculatePaymentMonth(billingMonth: MonthKey, dueMonthOffset: 0 | 1): MonthKey {
  return addMonthsToKey(billingMonth, dueMonthOffset);
}

export function calculateDueDate(statementMonth: MonthKey, dueDay: number, dueMonthOffset: 0 | 1): ISODate {
  return clampDayInMonth(calculatePaymentMonth(statementMonth, dueMonthOffset), dueDay);
}

export function isDateOverdue(dueDate: ISODate, status: string, today = new Date()): boolean {
  if (['PAID', 'SKIPPED', 'CANCELLED'].includes(status)) return false;
  const due = parseISO(`${dueDate}T23:59:59`);
  return isBefore(due, today);
}

export function isMonthWithin(monthKey: MonthKey, startDate: ISODate, endDate?: ISODate): boolean {
  const month = monthKeyToDate(monthKey);
  const start = startOfMonth(parseISO(startDate));
  if (isBefore(month, start)) return false;
  if (!endDate) return true;
  return !isAfter(month, startOfMonth(parseISO(endDate)));
}

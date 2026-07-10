import type { AppSettings, Category } from '../types/models';
import { currentMonthKey } from '../utils/date';
import { createId, nowIso } from '../utils/id';

export const APP_VERSION = '1.0.0';

export function createDefaultSettings(): AppSettings {
  const now = nowIso();
  return {
    id: 'app-settings',
    ownerName: 'เจ้าของ PayPlan',
    currency: 'THB',
    dateFormat: 'TH_SHORT',
    forecastStartMonth: currentMonthKey(),
    forecastMonths: 12,
    themeMode: 'SYSTEM',
    hideAmounts: false,
    backupReminderDays: 14,
    calculationView: 'PAYMENT_MONTH',
    appVersion: APP_VERSION,
    createdAt: now,
    updatedAt: now
  };
}

const categorySeeds: Array<[string, string, string, Category['appliesTo']]> = [
  ['บ้าน', 'House', '#0f766e', ['EXPENSE']],
  ['รถยนต์', 'Car', '#2563eb', ['EXPENSE']],
  ['มอเตอร์ไซค์', 'Bike', '#4f46e5', ['EXPENSE']],
  ['อาหาร', 'Utensils', '#ea580c', ['EXPENSE']],
  ['สัตว์เลี้ยง', 'PawPrint', '#db2777', ['EXPENSE']],
  ['สุขภาพ', 'HeartPulse', '#dc2626', ['EXPENSE']],
  ['ช้อปปิ้ง', 'ShoppingBag', '#9333ea', ['EXPENSE']],
  ['ความบันเทิง', 'Gamepad2', '#7c3aed', ['EXPENSE']],
  ['Subscription', 'Repeat2', '#0891b2', ['EXPENSE']],
  ['ครอบครัว', 'Users', '#c2410c', ['EXPENSE']],
  ['ท่องเที่ยว', 'Plane', '#0284c7', ['EXPENSE']],
  ['หนี้สิน', 'Landmark', '#b91c1c', ['EXPENSE']],
  ['เงินออม', 'PiggyBank', '#16a34a', ['SAVING']],
  ['การลงทุน', 'ChartNoAxesCombined', '#15803d', ['INVESTMENT']],
  ['รายได้', 'WalletCards', '#0d9488', ['INCOME']],
  ['อื่น ๆ', 'CircleEllipsis', '#64748b', ['INCOME', 'EXPENSE', 'SAVING', 'INVESTMENT']]
];

export function createDefaultCategories(): Category[] {
  const now = nowIso();
  return categorySeeds.map(([name, icon, color, appliesTo]) => ({
    id: createId(), name, icon, color, appliesTo, isActive: true, createdAt: now, updatedAt: now
  }));
}

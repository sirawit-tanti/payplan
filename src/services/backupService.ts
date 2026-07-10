import { db } from '../db/database';
import { backupSchema } from '../schemas/backup';
import type { ImportMode, PayPlanBackup } from '../types/backup';
import { APP_VERSION } from '../db/defaults';
import { nowIso } from '../utils/id';

export async function createBackup(): Promise<PayPlanBackup> {
  return {
    backupVersion: 1,
    appVersion: APP_VERSION,
    exportedAt: nowIso(),
    settings: await db.settings.toArray(),
    accounts: await db.accounts.toArray(),
    creditCards: await db.creditCards.toArray(),
    categories: await db.categories.toArray(),
    transactions: await db.transactions.toArray(),
    recurringRules: await db.recurringRules.toArray(),
    recurringOccurrences: await db.recurringOccurrences.toArray(),
    installmentPlans: await db.installmentPlans.toArray(),
    installmentSchedules: await db.installmentSchedules.toArray(),
    statementPayments: await db.statementPayments.toArray()
  };
}

export function parseBackup(text: string): PayPlanBackup {
  let raw: unknown;
  try { raw = JSON.parse(text); } catch { throw new Error('ไฟล์ไม่ใช่ JSON ที่ถูกต้อง'); }
  const result = backupSchema.safeParse(raw);
  if (!result.success) {
    const firstIssue = result.error.issues[0];
    throw new Error(`โครงสร้าง Backup ไม่ถูกต้อง: ${firstIssue?.path.join('.') || 'unknown'} ${firstIssue?.message || ''}`);
  }
  return result.data as PayPlanBackup;
}

export function backupCounts(backup: PayPlanBackup): Record<string, number> {
  return {
    บัญชี: backup.accounts.length,
    บัตรเครดิต: backup.creditCards.length,
    หมวดหมู่: backup.categories.length,
    รายการทั่วไป: backup.transactions.length,
    รายการประจำ: backup.recurringRules.length,
    รายการประจำรายเดือน: backup.recurringOccurrences.length,
    แผนผ่อน: backup.installmentPlans.length,
    งวดผ่อน: backup.installmentSchedules.length,
    การชำระใบแจ้งยอด: backup.statementPayments.length
  };
}

export async function importBackup(backup: PayPlanBackup, mode: ImportMode): Promise<void> {
  const tables = [
    db.settings, db.accounts, db.creditCards, db.categories, db.transactions,
    db.recurringRules, db.recurringOccurrences, db.installmentPlans,
    db.installmentSchedules, db.statementPayments
  ] as const;
  await db.transaction('rw', tables, async () => {
    if (mode === 'REPLACE') await Promise.all(tables.map((table) => table.clear()));
    await db.settings.bulkPut(backup.settings);
    await db.accounts.bulkPut(backup.accounts);
    await db.creditCards.bulkPut(backup.creditCards);
    await db.categories.bulkPut(backup.categories);
    await db.transactions.bulkPut(backup.transactions);
    await db.recurringRules.bulkPut(backup.recurringRules);
    await db.recurringOccurrences.bulkPut(backup.recurringOccurrences);
    await db.installmentPlans.bulkPut(backup.installmentPlans);
    await db.installmentSchedules.bulkPut(backup.installmentSchedules);
    await db.statementPayments.bulkPut(backup.statementPayments);
  });
}

export function backupFilename(exportedAt = new Date()): string {
  const pad = (value: number) => String(value).padStart(2, '0');
  return `payplan-backup-${exportedAt.getFullYear()}-${pad(exportedAt.getMonth() + 1)}-${pad(exportedAt.getDate())}-${pad(exportedAt.getHours())}${pad(exportedAt.getMinutes())}${pad(exportedAt.getSeconds())}.json`;
}

export async function saveBackupFile(): Promise<'SHARED' | 'DOWNLOADED'> {
  const backup = await createBackup();
  const file = new File([JSON.stringify(backup, null, 2)], backupFilename(), { type: 'application/json' });
  if (navigator.share && navigator.canShare?.({ files: [file] })) {
    await navigator.share({ title: 'PayPlan Backup', files: [file] });
    return 'SHARED';
  }
  downloadBlob(file, file.name);
  return 'DOWNLOADED';
}

export function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  URL.revokeObjectURL(url);
}

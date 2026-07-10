import { db } from '../db/database';
import type { MonthlySummary } from '../types/models';
import { downloadBlob } from './backupService';

function escapeCsv(value: string | number | undefined): string {
  const text = value === undefined ? '' : String(value);
  return `"${text.replaceAll('"', '""')}"`;
}

function downloadCsv(filename: string, headers: string[], rows: Array<Array<string | number | undefined>>): void {
  const content = [headers, ...rows].map((row) => row.map(escapeCsv).join(',')).join('\r\n');
  downloadBlob(new Blob([`\uFEFF${content}`], { type: 'text/csv;charset=utf-8' }), filename);
}

export async function exportTransactionsCsv(): Promise<void> {
  const rows = await db.transactions.toArray();
  downloadCsv('transactions.csv', ['id', 'ชื่อ', 'ประเภท', 'ยอดสตางค์', 'วันที่', 'เดือน', 'สถานะ', 'ช่องทาง', 'หมายเหตุ'],
    rows.map((item) => [item.id, item.name, item.type, item.amountCents, item.date, item.monthKey, item.status, item.paymentMethod, item.notes]));
}

export async function exportInstallmentPlansCsv(): Promise<void> {
  const rows = await db.installmentPlans.toArray();
  downloadCsv('installment-plans.csv', ['id', 'ชื่อ', 'ยอดผ่อน', 'จำนวนงวด', 'เริ่ม', 'สิ้นสุด', 'สถานะ'],
    rows.map((item) => [item.id, item.name, item.financedAmountCents, item.totalInstallments, item.startMonth, item.endMonth, item.status]));
}

export async function exportInstallmentSchedulesCsv(): Promise<void> {
  const rows = await db.installmentSchedules.toArray();
  downloadCsv('installment-schedules.csv', ['id', 'แผนผ่อน', 'งวด', 'เดือน', 'ยอดสตางค์', 'สถานะ', 'วันที่จ่าย'],
    rows.map((item) => [item.id, item.installmentPlanId, item.installmentNumber, item.monthKey, item.amountCents, item.status, item.paidAt]));
}

export async function exportStatementsCsv(): Promise<void> {
  const rows = await db.statementPayments.toArray();
  downloadCsv('credit-card-statements.csv', ['id', 'บัตรเครดิต', 'เดือนใบแจ้งยอด', 'ครบกำหนด', 'ยอด', 'จ่ายแล้ว', 'สถานะ'],
    rows.map((item) => [item.id, item.creditCardId, item.statementMonth, item.dueDate, item.amountCents, item.paidAmountCents, item.status]));
}

export function exportMonthlySummaryCsv(summaries: MonthlySummary[]): void {
  downloadCsv('monthly-summary.csv', ['เดือน', 'รายรับ', 'ประจำ', 'ทั่วไป', 'บัตรเครดิต', 'ผ่อน', 'ออม', 'ลงทุน', 'ภาระรวม', 'คงเหลือ'],
    summaries.map((item) => [item.monthKey, item.incomeCents, item.recurringCents, item.generalExpenseCents, item.creditCardFullCents, item.installmentCents, item.savingCents, item.investmentCents, item.totalObligationCents, item.remainingCents]));
}

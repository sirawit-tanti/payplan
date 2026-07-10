import type { TransactionStatus } from '../types/models';
import { statusLabels } from '../utils/labels';

const styles: Record<TransactionStatus, string> = {
  PLANNED: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200',
  PENDING: 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300',
  PAID: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300',
  PARTIAL: 'bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300',
  OVERDUE: 'bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-300',
  SKIPPED: 'bg-violet-100 text-violet-800 dark:bg-violet-950 dark:text-violet-300',
  CANCELLED: 'bg-slate-200 text-slate-500 dark:bg-slate-800 dark:text-slate-400'
};
export function StatusBadge({ status }: { status: TransactionStatus }) { return <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${styles[status]}`}>{statusLabels[status]}</span>; }

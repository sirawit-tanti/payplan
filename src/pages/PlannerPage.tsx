import { useMemo, useState } from 'react';
import { Check, Pencil, Search, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { PageHeader } from '../components/AppLayout';
import { MonthPicker } from '../components/MonthPicker';
import { MoneyText } from '../components/MoneyText';
import { StatusBadge } from '../components/StatusBadge';
import { EmptyState } from '../components/EmptyState';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { useMonthData } from '../hooks/useMonthData';
import { useSettings } from '../hooks/useSettings';
import type { MonthKey, TransactionStatus, TransactionType } from '../types/models';
import { currentMonthKey, formatDateThai, todayBangkok } from '../utils/date';
import { calculateMonthlySummary } from '../services/calculationService';
import { db } from '../db/database';
import { nowIso } from '../utils/id';
import { useToast } from '../components/Toast';
import { paymentMethodLabels, statusLabels, transactionTypeLabels } from '../utils/labels';

interface PlannerItem {
  id: string;
  source: 'TRANSACTION' | 'OCCURRENCE' | 'SCHEDULE';
  name: string;
  type: TransactionType | 'INSTALLMENT';
  amountCents: number;
  date?: string;
  categoryName: string;
  payment: string;
  cardName?: string;
  status: TransactionStatus;
  installmentLabel?: string;
  editPath: string;
}

export function PlannerPage() {
  const settings = useSettings();
  const { showToast } = useToast();
  const [month, setMonth] = useState<MonthKey>(currentMonthKey());
  const [query, setQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<'ALL' | TransactionType | 'INSTALLMENT'>('ALL');
  const [statusFilter, setStatusFilter] = useState<'ALL' | TransactionStatus>('ALL');
  const [deleteTarget, setDeleteTarget] = useState<PlannerItem | null>(null);
  const { transactions, occurrences, schedules, plans, rules, cards, categories } = useMonthData(month);
  const categoryMap = useMemo(() => new Map(categories.map((item) => [item.id, item.name])), [categories]);
  const cardMap = useMemo(() => new Map(cards.map((item) => [item.id, item.name])), [cards]);
  const ruleMap = useMemo(() => new Map(rules.map((item) => [item.id, item.name])), [rules]);
  const planMap = useMemo(() => new Map(plans.map((item) => [item.id, item])), [plans]);

  const matchingTransactions = transactions.filter((item) => {
    const targetMonth = item.paymentMethod === 'CREDIT_CARD' && settings.calculationView === 'PAYMENT_MONTH'
      ? (item.paymentMonth ?? item.monthKey)
      : item.monthKey;
    return targetMonth === month;
  });

  const items: PlannerItem[] = [
    ...matchingTransactions.map((item) => ({
      id: item.id,
      source: 'TRANSACTION' as const,
      name: item.name,
      type: item.type,
      amountCents: item.amountCents,
      date: item.date,
      categoryName: categoryMap.get(item.categoryId ?? '') ?? 'ไม่ระบุ',
      payment: paymentMethodLabels[item.paymentMethod],
      cardName: cardMap.get(item.creditCardId ?? ''),
      status: item.status,
      editPath: `/add?id=${item.id}`
    })),
    ...occurrences.map((item) => ({
      id: item.id,
      source: 'OCCURRENCE' as const,
      name: ruleMap.get(item.recurringRuleId) ?? 'รายการประจำ',
      type: item.type,
      amountCents: item.actualAmountCents ?? item.plannedAmountCents,
      date: item.dueDate,
      categoryName: categoryMap.get(item.categoryId ?? '') ?? 'ไม่ระบุ',
      payment: paymentMethodLabels[item.paymentMethod],
      cardName: cardMap.get(item.creditCardId ?? ''),
      status: item.status,
      editPath: `/recurring/${item.recurringRuleId}/edit?scope=MONTH&month=${month}`
    })),
    ...schedules.map((item) => {
      const plan = planMap.get(item.installmentPlanId);
      const status: TransactionStatus = item.status === 'PENDING' ? 'PENDING'
        : item.status === 'PAID' ? 'PAID'
          : item.status === 'PARTIAL' ? 'PARTIAL'
            : item.status === 'OVERDUE' ? 'OVERDUE'
              : 'SKIPPED';
      return {
        id: item.id,
        source: 'SCHEDULE' as const,
        name: plan?.name ?? 'รายการผ่อน',
        type: 'INSTALLMENT' as const,
        amountCents: item.amountCents,
        categoryName: categoryMap.get(plan?.categoryId ?? '') ?? 'ไม่ระบุ',
        payment: 'บัตรเครดิต',
        cardName: cardMap.get(plan?.creditCardId ?? ''),
        status,
        installmentLabel: `${item.installmentNumber}/${plan?.totalInstallments ?? '?'}`,
        editPath: `/installments/${item.installmentPlanId}`
      };
    })
  ].filter((item) => {
    const matchesSearch = `${item.name} ${item.categoryName} ${item.cardName ?? ''}`.toLowerCase().includes(query.toLowerCase());
    const matchesType = typeFilter === 'ALL' || item.type === typeFilter;
    const matchesStatus = statusFilter === 'ALL' || item.status === statusFilter;
    return matchesSearch && matchesType && matchesStatus;
  });

  const groups: Array<[string, (item: PlannerItem) => boolean]> = [
    ['รายรับ', (item) => item.type === 'INCOME'],
    ['ค่าใช้จ่ายประจำ', (item) => item.source === 'OCCURRENCE' && item.type === 'EXPENSE'],
    ['ค่าใช้จ่ายทั่วไป', (item) => item.source === 'TRANSACTION' && item.type === 'EXPENSE' && !item.cardName],
    ['บัตรเครดิตแบบจ่ายเต็ม', (item) => item.source === 'TRANSACTION' && item.type === 'EXPENSE' && Boolean(item.cardName)],
    ['รายการผ่อน', (item) => item.type === 'INSTALLMENT'],
    ['เงินออม', (item) => item.type === 'SAVING'],
    ['เงินลงทุน', (item) => item.type === 'INVESTMENT']
  ];
  const summary = calculateMonthlySummary(month, transactions, occurrences, schedules, settings.calculationView);

  const markPaid = async (item: PlannerItem) => {
    const patch = { status: 'PAID', paidAt: todayBangkok(), updatedAt: nowIso() } as const;
    if (item.source === 'TRANSACTION') await db.transactions.update(item.id, { status: 'PAID', updatedAt: patch.updatedAt });
    if (item.source === 'OCCURRENCE') await db.recurringOccurrences.update(item.id, patch);
    if (item.source === 'SCHEDULE') await db.installmentSchedules.update(item.id, patch);
    showToast('ทำเครื่องหมายว่าชำระแล้ว');
  };

  const remove = async () => {
    if (!deleteTarget) return;
    if (deleteTarget.source === 'TRANSACTION') {
      await db.transactions.delete(deleteTarget.id);
      showToast('ลบรายการแล้ว');
    } else if (deleteTarget.source === 'OCCURRENCE') {
      await db.recurringOccurrences.update(deleteTarget.id, { status: 'SKIPPED', updatedAt: nowIso() });
      showToast('ข้ามรายการประจำในเดือนนี้แล้ว');
    } else {
      await db.installmentSchedules.update(deleteTarget.id, { status: 'SKIPPED', updatedAt: nowIso() });
      showToast('ข้ามงวดนี้แล้ว');
    }
    setDeleteTarget(null);
  };

  return <>
    <PageHeader title="แผนรายเดือน" description={settings.calculationView === 'PAYMENT_MONTH' ? 'คำนวณตามเดือนที่ต้องชำระจริง' : 'คำนวณตามเดือนที่ซื้อ'} action={<Link to="/add" className="btn-primary !min-h-10 !px-3">เพิ่มรายการ</Link>}/>
    <MonthPicker value={month} onChange={setMonth}/>
    <div className="relative mt-4"><Search className="absolute left-3 top-3 text-slate-400" size={20}/><input className="input pl-10" placeholder="ค้นหาชื่อ หมวดหมู่ หรือบัตร" value={query} onChange={(event) => setQuery(event.target.value)}/></div>
    <div className="mt-3 grid grid-cols-2 gap-2">
      <select className="input" aria-label="กรองตามประเภท" value={typeFilter} onChange={(event) => setTypeFilter(event.target.value as typeof typeFilter)}><option value="ALL">ทุกประเภท</option>{Object.entries(transactionTypeLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}<option value="INSTALLMENT">รายการผ่อน</option></select>
      <select className="input" aria-label="กรองตามสถานะ" value={statusFilter} onChange={(event) => setStatusFilter(event.target.value as typeof statusFilter)}><option value="ALL">ทุกสถานะ</option>{Object.entries(statusLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select>
    </div>
    <div className="mt-5 space-y-6">{groups.map(([title, predicate]) => {
      const groupItems = items.filter(predicate);
      if (groupItems.length === 0) return null;
      return <section key={title}><div className="mb-2 flex items-center justify-between"><h2 className="section-title">{title}</h2><MoneyText cents={groupItems.reduce((sum, item) => sum + item.amountCents, 0)} className="font-semibold"/></div><div className="space-y-3">{groupItems.map((item) => <article key={`${item.source}-${item.id}`} className="card"><div className="flex items-start justify-between gap-3"><div className="min-w-0"><h3 className="truncate font-semibold">{item.name}</h3><p className="mt-1 text-xs text-slate-500">{item.categoryName} · {item.payment}{item.cardName ? ` · ${item.cardName}` : ''}</p>{item.date && <p className="mt-1 text-xs text-slate-500">ครบกำหนด/วันที่ {formatDateThai(item.date)}</p>}</div><MoneyText cents={item.amountCents} className="shrink-0 font-bold"/></div><div className="mt-3 flex flex-wrap items-center gap-2"><StatusBadge status={item.status}/>{item.installmentLabel && <span className="rounded-full bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700 dark:bg-blue-950 dark:text-blue-300">งวด {item.installmentLabel}</span>}<div className="ml-auto flex gap-1">{item.status !== 'PAID' && <button type="button" aria-label="ชำระแล้ว" className="grid h-10 w-10 place-items-center rounded-xl bg-emerald-50 text-emerald-700 dark:bg-emerald-950" onClick={() => void markPaid(item)}><Check size={18}/></button>}<Link aria-label="แก้ไข" className="grid h-10 w-10 place-items-center rounded-xl bg-slate-100 dark:bg-slate-800" to={item.editPath}><Pencil size={18}/></Link><button type="button" aria-label={item.source === 'TRANSACTION' ? 'ลบ' : 'ข้ามเดือนนี้'} className="grid h-10 w-10 place-items-center rounded-xl bg-red-50 text-red-600 dark:bg-red-950" onClick={() => setDeleteTarget(item)}><Trash2 size={18}/></button></div></div></article>)}</div></section>;
    })}</div>
    {items.length === 0 && <div className="mt-5"><EmptyState title="ไม่พบรายการในเดือนนี้" description="ลองเปลี่ยนตัวกรอง หรือกดเพิ่มรายการเพื่อเริ่มวางแผน"/></div>}
    <section className="sticky bottom-24 mt-6 rounded-2xl bg-slate-950 p-4 text-white shadow-xl dark:bg-brand-900"><div className="flex justify-between text-sm"><span>รายรับ</span><MoneyText cents={summary.incomeCents}/></div><div className="mt-2 flex justify-between text-sm"><span>ภาระทั้งหมด</span><MoneyText cents={summary.totalObligationCents}/></div><div className="my-3 border-t border-white/20"/><div className="flex justify-between text-lg font-extrabold"><span>เงินคงเหลือ</span><MoneyText cents={summary.remainingCents}/></div></section>
    <ConfirmDialog open={Boolean(deleteTarget)} title={deleteTarget?.source === 'TRANSACTION' ? 'ลบรายการนี้หรือไม่' : 'ข้ามรายการนี้ในเดือนนี้หรือไม่'} description={deleteTarget?.source === 'TRANSACTION' ? 'ข้อมูลที่ลบจะกู้คืนได้จากไฟล์ Backup เท่านั้น' : 'ระบบจะเก็บโครงสร้างรายการเดิมไว้ แต่ไม่นำยอดนี้มาคำนวณในเดือนนี้'} danger confirmText={deleteTarget?.source === 'TRANSACTION' ? 'ลบรายการ' : 'ข้ามเดือนนี้'} onClose={() => setDeleteTarget(null)} onConfirm={remove}/>
  </>;
}

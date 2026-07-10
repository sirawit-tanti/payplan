import { useEffect, useMemo, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { AlertTriangle, Archive, ArrowDownCircle, ArrowUpCircle, CalendarClock, Eye, EyeOff, PiggyBank, ReceiptText, WalletCards } from 'lucide-react';
import { db } from '../db/database';
import { PageHeader } from '../components/AppLayout';
import { MonthPicker } from '../components/MonthPicker';
import { MoneyText } from '../components/MoneyText';
import { useSettings } from '../hooks/useSettings';
import { addMonthsToKey, calculateDueDate, currentMonthKey, formatDateThai, formatMonthThai } from '../utils/date';
import type { MonthKey } from '../types/models';
import { calculateMonthlySummary } from '../services/calculationService';
import { ensureRecurringOccurrences } from '../services/occurrenceSync';
import { nowIso } from '../utils/id';
import { formatMoney } from '../utils/money';
import { saveBackupFile } from '../services/backupService';
import { useToast } from '../components/Toast';

export function DashboardPage() {
  const settings = useSettings();
  const { showToast } = useToast();
  const [month, setMonth] = useState<MonthKey>(currentMonthKey());
  const sixMonths = useMemo(() => Array.from({ length: 6 }, (_, index) => addMonthsToKey(month, index - 5)), [month]);
  useEffect(() => { void ensureRecurringOccurrences(sixMonths); }, [sixMonths]);
  const transactions = useLiveQuery(() => db.transactions.toArray(), [], []);
  const occurrences = useLiveQuery(() => db.recurringOccurrences.where('monthKey').anyOf(sixMonths).toArray(), [sixMonths.join(',')], []);
  const schedules = useLiveQuery(() => db.installmentSchedules.where('monthKey').anyOf(sixMonths).toArray(), [sixMonths.join(',')], []);
  const plans = useLiveQuery(() => db.installmentPlans.where('status').equals('ACTIVE').toArray(), [], []);
  const categories = useLiveQuery(() => db.categories.toArray(), [], []);
  const cards = useLiveQuery(() => db.creditCards.filter((item) => item.isActive).toArray(), [], []);
  const summary = calculateMonthlySummary(month, transactions, occurrences, schedules, settings.calculationView);
  const chartData = sixMonths.map((monthKey) => {
    const item = calculateMonthlySummary(monthKey, transactions, occurrences, schedules, settings.calculationView);
    return { month: formatMonthThai(monthKey).replace(/\s\d+$/, ''), รายรับ: item.incomeCents / 100, รายจ่าย: item.totalObligationCents / 100, คงเหลือ: item.remainingCents / 100 };
  });
  const categoryMap = new Map(categories.map((item) => [item.id, item.name]));
  const categoryTotals = new Map<string, number>();
  transactions.filter((item) => item.type === 'EXPENSE' && ((settings.calculationView === 'PAYMENT_MONTH' && (item.paymentMonth ?? item.monthKey) === month) || (settings.calculationView === 'PURCHASE_MONTH' && item.monthKey === month))).forEach((item) => categoryTotals.set(categoryMap.get(item.categoryId ?? '') ?? 'อื่น ๆ', (categoryTotals.get(categoryMap.get(item.categoryId ?? '') ?? 'อื่น ๆ') ?? 0) + item.amountCents));
  occurrences.filter((item) => item.monthKey === month && item.type === 'EXPENSE').forEach((item) => categoryTotals.set(categoryMap.get(item.categoryId ?? '') ?? 'อื่น ๆ', (categoryTotals.get(categoryMap.get(item.categoryId ?? '') ?? 'อื่น ๆ') ?? 0) + (item.actualAmountCents ?? item.plannedAmountCents)));
  const topCategories = [...categoryTotals.entries()].sort((a, b) => b[1] - a[1]).slice(0, 3);
  const activeStatuses = new Set(['PLANNED', 'PENDING', 'PARTIAL', 'OVERDUE']);
  const upcomingItems = [
    ...occurrences.filter((item) => item.monthKey === month && activeStatuses.has(item.status)).map((item) => ({ name: categoryMap.get(item.categoryId ?? '') ? `${categoryMap.get(item.categoryId ?? '')}: รายการประจำ` : 'รายการประจำ', dueDate: item.dueDate, cents: item.actualAmountCents ?? item.plannedAmountCents })),
    ...transactions.filter((item) => item.monthKey === month && item.paymentMethod !== 'CREDIT_CARD' && activeStatuses.has(item.status)).map((item) => ({ name: item.name, dueDate: item.date, cents: item.amountCents }))
  ].sort((a, b) => a.dueDate.localeCompare(b.dueDate)).slice(0, 3);
  const earliestCard = cards
    .map((card) => ({ card, dueDate: calculateDueDate(month, card.dueDay, card.dueMonthOffset) }))
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate))[0];
  const backupAgeDays = settings.lastBackupAt ? Math.floor((Date.now() - new Date(settings.lastBackupAt).getTime()) / 86400000) : Number.POSITIVE_INFINITY;
  const backupDue = backupAgeDays >= settings.backupReminderDays;
  const toggleAmounts = async () => { await db.settings.update('app-settings', { hideAmounts: !settings.hideAmounts, updatedAt: nowIso() }); };
  const backupNow = async () => { try { await saveBackupFile(); await db.settings.update('app-settings', { lastBackupAt: nowIso(), updatedAt: nowIso() }); showToast('สำรองข้อมูลเรียบร้อยแล้ว'); } catch (error) { showToast(error instanceof Error ? error.message : 'สำรองข้อมูลไม่สำเร็จ', 'error'); } };

  const stats = [
    { label: 'รายรับทั้งหมด', value: summary.incomeCents, icon: ArrowUpCircle, tone: 'text-emerald-600' },
    { label: 'ภาระทั้งหมด', value: summary.totalObligationCents, icon: ArrowDownCircle, tone: 'text-red-600' },
    { label: 'เงินคงเหลือ', value: summary.remainingCents, icon: WalletCards, tone: summary.remainingCents >= 0 ? 'text-brand-700' : 'text-red-600' },
    { label: 'เงินออมและลงทุน', value: summary.savingCents + summary.investmentCents, icon: PiggyBank, tone: 'text-blue-600' }
  ];

  return <>
    <PageHeader title="PayPlan" description={`ภาพรวมของ ${settings.ownerName}`} action={<button type="button" className="btn-secondary !min-h-10 !px-3" onClick={() => void toggleAmounts()}>{settings.hideAmounts ? <Eye size={18}/> : <EyeOff size={18}/>}</button>} />
    <MonthPicker value={month} onChange={setMonth}/>
    {backupDue && <div className="mt-4 flex items-start gap-3 rounded-2xl bg-amber-50 p-4 text-amber-900 ring-1 ring-amber-200 dark:bg-amber-950/40 dark:text-amber-200 dark:ring-amber-900"><Archive className="mt-0.5 shrink-0"/><div className="flex-1"><p className="font-semibold">ควรสำรองข้อมูลตอนนี้</p><p className="mt-1 text-sm">{settings.lastBackupAt ? `สำรองครั้งล่าสุดเมื่อ ${backupAgeDays} วันที่แล้ว` : 'ยังไม่เคยสำรองข้อมูลบนอุปกรณ์นี้'}</p><button type="button" className="mt-3 rounded-xl bg-amber-900 px-3 py-2 text-sm font-semibold text-white dark:bg-amber-300 dark:text-amber-950" onClick={() => void backupNow()}>สำรองข้อมูลตอนนี้</button></div></div>}
    <section className="mt-4 grid grid-cols-2 gap-3">
      {stats.map(({ label, value, icon: Icon, tone }) => <article key={label} className="card"><Icon className={tone} size={22}/><p className="mt-3 text-xs text-slate-500">{label}</p><MoneyText cents={value} className={`mt-1 block text-lg font-extrabold ${tone}`}/></article>)}
    </section>
    <section className="mt-4 card"><h2 className="section-title">รายละเอียดภาระเดือนนี้</h2><div className="mt-4 space-y-3 text-sm">
      {[['ค่าใช้จ่ายประจำ', summary.recurringCents], ['ค่าใช้จ่ายทั่วไป', summary.generalExpenseCents], ['บัตรเครดิตแบบจ่ายเต็ม', summary.creditCardFullCents], ['ยอดผ่อน', summary.installmentCents], ['เงินออม', summary.savingCents], ['เงินลงทุน', summary.investmentCents]].map(([label, value]) => <div key={String(label)} className="flex justify-between gap-3"><span className="text-slate-500">{label}</span><MoneyText cents={Number(value)} className="font-semibold"/></div>)}
    </div></section>
    <section className="mt-4 card"><div className="flex items-center justify-between"><h2 className="section-title">ย้อนหลัง 6 เดือน</h2><span className="text-xs text-slate-500">บาท</span></div><div className="mt-4 h-56"><ResponsiveContainer width="100%" height="100%"><AreaChart data={chartData}><CartesianGrid strokeDasharray="3 3" vertical={false}/><XAxis dataKey="month" fontSize={11}/><YAxis hide/><Tooltip formatter={(value) => formatMoney(Number(value) * 100, settings.hideAmounts)}/><Area type="monotone" dataKey="รายรับ" stroke="#0d9488" fill="#ccfbf1"/><Area type="monotone" dataKey="รายจ่าย" stroke="#dc2626" fill="#fee2e2"/><Area type="monotone" dataKey="คงเหลือ" stroke="#2563eb" fill="#dbeafe"/></AreaChart></ResponsiveContainer></div></section>
    <section className="mt-4 grid gap-3 sm:grid-cols-2"><article className="card"><div className="flex items-center gap-2"><ReceiptText className="text-brand-700"/><h2 className="section-title">สถานะสำคัญ</h2></div><div className="mt-4 space-y-3 text-sm"><div className="flex justify-between"><span>รายการยังไม่ได้จ่าย</span><b>{summary.unpaidCount} รายการ</b></div><div className="flex justify-between"><span>รายการผ่อนที่ยังไม่หมด</span><b>{plans.length} รายการ</b></div><div className="flex justify-between"><span>บัตรเครดิตที่เปิดใช้</span><b>{cards.length} ใบ</b></div>{earliestCard && <div className="border-t border-slate-200 pt-3 dark:border-slate-800"><p className="text-xs text-slate-500">บัตรที่ครบกำหนดเร็วที่สุด</p><div className="mt-1 flex justify-between gap-2"><b>{earliestCard.card.name}</b><span>{formatDateThai(earliestCard.dueDate)}</span></div></div>}</div></article><article className="card"><div className="flex items-center gap-2"><CalendarClock className="text-violet-600"/><h2 className="section-title">รายการใกล้ครบกำหนด</h2></div><div className="mt-4 space-y-3 text-sm">{upcomingItems.length === 0 ? <p className="text-slate-500">ไม่มีรายการรอชำระที่ระบุวันที่</p> : upcomingItems.map((item) => <div key={`${item.name}-${item.dueDate}`}><div className="flex justify-between gap-3"><span className="truncate">{item.name}</span><MoneyText cents={item.cents} className="shrink-0 font-semibold"/></div><p className="text-xs text-slate-500">{formatDateThai(item.dueDate)}</p></div>)}</div></article></section>
    <section className="mt-4 card"><div className="flex items-center gap-2"><CalendarClock className="text-violet-600"/><h2 className="section-title">หมวดที่ใช้มากที่สุด</h2></div><div className="mt-4 space-y-3 text-sm">{topCategories.length === 0 ? <p className="text-slate-500">ยังไม่มีข้อมูลในเดือนนี้</p> : topCategories.map(([name, cents], index) => <div key={name} className="flex items-center justify-between"><span>{index + 1}. {name}</span><MoneyText cents={cents} className="font-semibold"/></div>)}</div></section>
    {summary.remainingCents < 0 && <div className="mt-4 flex items-center gap-3 rounded-2xl bg-red-50 p-4 text-red-800 dark:bg-red-950/40 dark:text-red-300"><AlertTriangle/><p className="text-sm font-semibold">เงินคงเหลือเดือนนี้ติดลบ ควรทบทวนค่าใช้จ่ายที่ลดได้หรือเลื่อนรายการที่ยังไม่จำเป็น</p></div>}
  </>;
}

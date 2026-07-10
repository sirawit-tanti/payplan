import { useLiveQuery } from 'dexie-react-hooks';
import { ArrowLeft, Check } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { PageHeader } from '../components/AppLayout';
import { EmptyState } from '../components/EmptyState';
import { MoneyText } from '../components/MoneyText';
import { StatusBadge } from '../components/StatusBadge';
import { useToast } from '../components/Toast';
import { db } from '../db/database';
import { calculateInstallmentRemaining } from '../services/installmentService';
import { formatMonthThai, todayBangkok } from '../utils/date';
import { nowIso } from '../utils/id';

export function InstallmentDetailPage() {
  const { id = '' } = useParams(); const { showToast } = useToast(); const plan = useLiveQuery(() => db.installmentPlans.get(id), [id]); const schedules = useLiveQuery(() => db.installmentSchedules.where('installmentPlanId').equals(id).sortBy('installmentNumber'), [id], []); const card = useLiveQuery(() => plan ? db.creditCards.get(plan.creditCardId) : undefined, [plan?.creditCardId]);
  if (!plan) return <><PageHeader title="รายละเอียดรายการผ่อน"/><EmptyState title="ไม่พบรายการผ่อน"/></>;
  const progress = calculateInstallmentRemaining(schedules); const percent = Math.round((progress.paidCount / plan.totalInstallments) * 100);
  const markPaid = async (scheduleId: string) => { await db.installmentSchedules.update(scheduleId, { status: 'PAID', paidAt: todayBangkok(), updatedAt: nowIso() }); const remaining = await db.installmentSchedules.where('installmentPlanId').equals(plan.id).filter((item) => item.status !== 'PAID' && item.status !== 'SKIPPED').count(); if (remaining === 0) await db.installmentPlans.update(plan.id, { status: 'COMPLETED', updatedAt: nowIso() }); showToast('บันทึกงวดที่ชำระแล้ว'); };
  return <><PageHeader title={plan.name} description={`${card?.name ?? 'ไม่พบบัตร'} · ${plan.totalInstallments} งวด`} action={<Link to="/installments" className="btn-secondary !min-h-10 !px-3"><ArrowLeft size={18}/>กลับ</Link>}/><section className="card"><div className="grid grid-cols-2 gap-4"><div><p className="text-xs text-slate-500">จ่ายแล้ว</p><p className="mt-1 text-xl font-extrabold">{progress.paidCount} งวด</p><MoneyText cents={progress.paidCents} className="text-sm text-slate-500"/></div><div><p className="text-xs text-slate-500">คงเหลือ</p><p className="mt-1 text-xl font-extrabold">{progress.remainingCount} งวด</p><MoneyText cents={progress.remainingCents} className="text-sm text-slate-500"/></div></div><div className="mt-5 h-3 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800"><div className="h-full bg-brand-600" style={{ width: `${percent}%` }}/></div><div className="mt-2 flex justify-between text-xs text-slate-500"><span>เริ่ม {formatMonthThai(plan.startMonth)}</span><span>สิ้นสุด {formatMonthThai(plan.endMonth)}</span></div></section><section className="mt-5"><h2 className="section-title mb-3">ตารางงวดทั้งหมด</h2><div className="space-y-3">{schedules.map((item) => { const txStatus = item.status === 'PENDING' ? 'PENDING' : item.status === 'PAID' ? 'PAID' : item.status === 'PARTIAL' ? 'PARTIAL' : item.status === 'OVERDUE' ? 'OVERDUE' : 'SKIPPED'; return <article key={item.id} className="card"><div className="flex items-center justify-between gap-3"><div><p className="font-semibold">งวด {item.installmentNumber}/{plan.totalInstallments}</p><p className="text-xs text-slate-500">{formatMonthThai(item.monthKey)}</p></div><div className="text-right"><MoneyText cents={item.amountCents} className="font-bold"/><div className="mt-1"><StatusBadge status={txStatus}/></div></div></div>{item.status !== 'PAID' && item.status !== 'SKIPPED' && <button type="button" className="btn-secondary mt-3 w-full !min-h-9 text-sm text-emerald-700" onClick={() => void markPaid(item.id)}><Check size={17}/>ทำเครื่องหมายว่าชำระแล้ว</button>}</article>; })}</div></section></>;
}

import { useLiveQuery } from 'dexie-react-hooks';
import { Plus, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { PageHeader } from '../components/AppLayout';
import { EmptyState } from '../components/EmptyState';
import { MoneyText } from '../components/MoneyText';
import { useToast } from '../components/Toast';
import { db } from '../db/database';
import { deleteInstallmentPlan } from '../services/repository';
import { calculateInstallmentRemaining } from '../services/installmentService';
import { formatMonthThai } from '../utils/date';

export function InstallmentsPage() {
  const { showToast } = useToast(); const plans = useLiveQuery(() => db.installmentPlans.toArray(), [], []); const schedules = useLiveQuery(() => db.installmentSchedules.toArray(), [], []); const cards = useLiveQuery(() => db.creditCards.toArray(), [], []); const cardMap = new Map(cards.map((item) => [item.id, item.name]));
  const remove = async (id: string) => { if (!confirm('ลบแผนผ่อนและตารางงวดทั้งหมดหรือไม่?')) return; await deleteInstallmentPlan(id); showToast('ลบแผนผ่อนแล้ว'); };
  return <><PageHeader title="รายการผ่อน" description="ติดตามยอดคงเหลือและงวดที่กำลังจ่าย" action={<Link to="/installments/new" className="btn-primary !min-h-10 !px-3"><Plus size={18}/>เพิ่ม</Link>}/>{plans.length === 0 ? <EmptyState title="ยังไม่มีรายการผ่อน" description="เพิ่มแผนผ่อนเพื่อให้ระบบสร้างตารางงวดอัตโนมัติ"/> : <div className="space-y-4">{plans.map((plan) => { const planSchedules = schedules.filter((item) => item.installmentPlanId === plan.id); const progress = calculateInstallmentRemaining(planSchedules); const percent = plan.totalInstallments === 0 ? 0 : Math.round((progress.paidCount / plan.totalInstallments) * 100); return <article key={plan.id} className="card"><Link to={`/installments/${plan.id}`} className="block"><div className="flex items-start justify-between gap-3"><div><span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${plan.status === 'ACTIVE' ? 'bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300' : 'bg-slate-100 text-slate-600 dark:bg-slate-800'}`}>{plan.status === 'ACTIVE' ? 'กำลังผ่อน' : plan.status === 'COMPLETED' ? 'ผ่อนครบแล้ว' : 'ยกเลิก'}</span><h2 className="mt-2 font-bold">{plan.name}</h2><p className="mt-1 text-xs text-slate-500">{cardMap.get(plan.creditCardId) ?? 'ไม่พบบัตร'} · สิ้นสุด {formatMonthThai(plan.endMonth)}</p></div><MoneyText cents={progress.remainingCents} className="font-bold"/></div><div className="mt-4 h-2 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800"><div className="h-full rounded-full bg-brand-600" style={{ width: `${percent}%` }}/></div><div className="mt-2 flex justify-between text-xs text-slate-500"><span>จ่ายแล้ว {progress.paidCount}/{plan.totalInstallments} งวด</span><span>{percent}%</span></div></Link><button type="button" aria-label="ลบแผนผ่อน" className="mt-3 flex items-center gap-1 text-xs font-semibold text-red-600" onClick={() => void remove(plan.id)}><Trash2 size={15}/>ลบแผนผ่อน</button></article>; })}</div>}</>;
}

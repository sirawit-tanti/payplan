import { useLiveQuery } from 'dexie-react-hooks';
import { CreditCard as CreditCardIcon, Plus } from 'lucide-react';
import { Link } from 'react-router-dom';
import { PageHeader } from '../components/AppLayout';
import { EmptyState } from '../components/EmptyState';
import { MoneyText } from '../components/MoneyText';
import { db } from '../db/database';
import { currentMonthKey } from '../utils/date';

export function CardsPage() {
  const cards = useLiveQuery(() => db.creditCards.toArray(), [], []);
  const transactions = useLiveQuery(() => db.transactions.toArray(), [], []);
  const schedules = useLiveQuery(() => db.installmentSchedules.where('monthKey').equals(currentMonthKey()).toArray(), [], []);
  const plans = useLiveQuery(() => db.installmentPlans.toArray(), [], []);
  const occurrences = useLiveQuery(() => db.recurringOccurrences.where('monthKey').equals(currentMonthKey()).toArray(), [], []);
  const planMap = new Map(plans.map((item) => [item.id, item]));
  return <>
    <PageHeader title="บัตรเครดิต" description="เก็บเฉพาะชื่อบัตรและเลขท้าย 4 หลัก" action={<Link to="/cards/new" className="btn-primary !min-h-10 !px-3"><Plus size={18}/>เพิ่มบัตร</Link>}/>
    {cards.length === 0 ? <EmptyState title="ยังไม่มีบัตรเครดิต" description="เพิ่มบัตรเพื่อให้ระบบคำนวณรอบบิลและเดือนชำระอัตโนมัติ"/> : <div className="space-y-4">{cards.map((card) => {
      const full = transactions.filter((item) => item.creditCardId === card.id && item.billingMonth === currentMonthKey() && item.type === 'EXPENSE' && !['CANCELLED', 'SKIPPED'].includes(item.status)).reduce((sum, item) => sum + item.amountCents, 0);
      const recurring = occurrences.filter((item) => item.creditCardId === card.id && item.type === 'EXPENSE' && !['CANCELLED', 'SKIPPED'].includes(item.status)).reduce((sum, item) => sum + (item.actualAmountCents ?? item.plannedAmountCents), 0);
      const installment = schedules.filter((item) => planMap.get(item.installmentPlanId)?.creditCardId === card.id && item.status !== 'SKIPPED').reduce((sum, item) => sum + item.amountCents, 0);
      const used = full + recurring + installment;
      return <Link key={card.id} to={`/cards/${card.id}`} className="block rounded-3xl p-5 text-white shadow-lg transition active:scale-[.99]" style={{ background: `linear-gradient(135deg, ${card.color}, #0f172a)` }}><div className="flex items-start justify-between"><div><p className="text-sm text-white/70">{card.issuer}</p><h2 className="mt-1 text-xl font-extrabold">{card.name}</h2><p className="mt-1 tracking-[0.25em] text-white/80">•••• {card.last4}</p></div><CreditCardIcon size={34}/></div><div className="mt-8 grid grid-cols-2 gap-4"><div><p className="text-xs text-white/70">ยอดรอบปัจจุบัน</p><MoneyText cents={used} className="mt-1 block text-lg font-bold"/></div><div><p className="text-xs text-white/70">วงเงินคงเหลือประมาณ</p><MoneyText cents={Math.max(0, card.limitCents - used)} className="mt-1 block text-lg font-bold"/></div></div><div className="mt-4 flex justify-between text-xs text-white/70"><span>ตัดรอบวันที่ {card.statementDay}</span><span>ครบกำหนดวันที่ {card.dueDay}</span></div></Link>;
    })}</div>}
    <div className="mt-5 rounded-2xl bg-amber-50 p-4 text-sm text-amber-900 ring-1 ring-amber-200 dark:bg-amber-950/40 dark:text-amber-200 dark:ring-amber-900"><b>ความเป็นส่วนตัว:</b> PayPlan ไม่เก็บเลขบัตรเต็ม, CVV, PIN, OTP หรือรหัสธนาคาร และไม่มีการส่งข้อมูลออกจากอุปกรณ์</div>
  </>;
}

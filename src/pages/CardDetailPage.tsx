import { useEffect, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { ArrowLeft, CheckCircle2, Pencil, Trash2 } from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { PageHeader } from '../components/AppLayout';
import { EmptyState } from '../components/EmptyState';
import { MoneyText } from '../components/MoneyText';
import { MonthPicker } from '../components/MonthPicker';
import { useToast } from '../components/Toast';
import { db } from '../db/database';
import type { MonthKey, StatementStatus } from '../types/models';
import { calculateDueDate, currentMonthKey, formatDateThai, formatMonthThai, todayBangkok } from '../utils/date';
import { createId, nowIso } from '../utils/id';
import { bahtToSatang, satangToBaht } from '../utils/money';

export function CardDetailPage() {
  const { id = '' } = useParams();
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [month, setMonth] = useState<MonthKey>(currentMonthKey());
  const [paymentAmount, setPaymentAmount] = useState('0');
  const [paymentAccountId, setPaymentAccountId] = useState('');
  const card = useLiveQuery(() => db.creditCards.get(id), [id]);
  const transactions = useLiveQuery(() => db.transactions.where('creditCardId').equals(id).toArray(), [id], []);
  const plans = useLiveQuery(() => db.installmentPlans.where('creditCardId').equals(id).toArray(), [id], []);
  const allSchedules = useLiveQuery(() => db.installmentSchedules.toArray(), [], []);
  const rules = useLiveQuery(() => db.recurringRules.toArray(), [], []);
  const occurrences = useLiveQuery(() => db.recurringOccurrences.where('creditCardId').equals(id).toArray(), [id], []);
  const payments = useLiveQuery(() => db.statementPayments.where('creditCardId').equals(id).reverse().sortBy('statementMonth'), [id], []);
  const accounts = useLiveQuery(() => db.accounts.filter((item) => item.isActive).toArray(), [], []);

  const planIds = new Set(plans.map((item) => item.id));
  const schedules = allSchedules.filter((item) => planIds.has(item.installmentPlanId));
  const full = transactions.filter((item) => item.billingMonth === month && item.type === 'EXPENSE' && !['SKIPPED', 'CANCELLED'].includes(item.status));
  const recurring = occurrences.filter((item) => item.monthKey === month && item.type === 'EXPENSE' && !['SKIPPED', 'CANCELLED'].includes(item.status));
  const installments = schedules.filter((item) => item.monthKey === month && item.status !== 'SKIPPED');
  const fullCents = full.reduce((sum, item) => sum + item.amountCents, 0);
  const recurringCents = recurring.reduce((sum, item) => sum + (item.actualAmountCents ?? item.plannedAmountCents), 0);
  const installmentCents = installments.reduce((sum, item) => sum + item.amountCents, 0);
  const totalCents = fullCents + recurringCents + installmentCents;
  const paid = payments.find((item) => item.statementMonth === month);

  useEffect(() => {
    setPaymentAmount(String(satangToBaht(paid?.paidAmountCents ?? totalCents)));
    setPaymentAccountId(paid?.accountId ?? '');
  }, [month, paid?.paidAmountCents, paid?.accountId, totalCents]);

  if (!card) return <><PageHeader title="รายละเอียดบัตร"/><EmptyState title="ไม่พบบัตรเครดิต"/></>;

  const saveStatementPayment = async () => {
    try {
      const paidAmountCents = bahtToSatang(paymentAmount);
      if (paidAmountCents < 0 || paidAmountCents > totalCents) throw new Error('ยอดชำระต้องอยู่ระหว่าง 0 ถึงยอดใบแจ้งยอด');
      const status: StatementStatus = paidAmountCents === 0 ? 'PENDING' : paidAmountCents >= totalCents ? 'PAID' : 'PARTIAL';
      const now = nowIso();
      await db.statementPayments.put({
        id: paid?.id ?? createId(),
        creditCardId: card.id,
        statementMonth: month,
        dueDate: calculateDueDate(month, card.dueDay, card.dueMonthOffset),
        amountCents: totalCents,
        paidAmountCents,
        status,
        paidAt: paidAmountCents > 0 ? todayBangkok() : undefined,
        accountId: paymentAccountId || undefined,
        createdAt: paid?.createdAt ?? now,
        updatedAt: now
      });
      showToast('บันทึกการชำระใบแจ้งยอดแล้ว โดยไม่เพิ่มค่าใช้จ่ายซ้ำ');
    } catch (error) {
      showToast(error instanceof Error ? error.message : 'บันทึกการชำระไม่สำเร็จ', 'error');
    }
  };

  const remove = async () => {
    if (!confirm('ลบบัตรนี้หรือไม่? รายการเดิมจะยังอยู่แต่ไม่สามารถอ้างอิงบัตรนี้ได้')) return;
    await db.creditCards.delete(card.id);
    showToast('ลบบัตรแล้ว');
    navigate('/cards');
  };

  const statementItems = [
    ...full.map((item) => ({ id: item.id, name: item.name, cents: item.amountCents, detail: item.merchant ?? 'ซื้อแบบจ่ายเต็ม' })),
    ...recurring.map((item) => ({ id: item.id, name: rules.find((rule) => rule.id === item.recurringRuleId)?.name ?? 'รายการประจำ', cents: item.actualAmountCents ?? item.plannedAmountCents, detail: 'รายการประจำ' })),
    ...installments.map((item) => ({ id: item.id, name: plans.find((plan) => plan.id === item.installmentPlanId)?.name ?? 'รายการผ่อน', cents: item.amountCents, detail: `งวด ${item.installmentNumber}/${plans.find((plan) => plan.id === item.installmentPlanId)?.totalInstallments ?? '?'}` }))
  ];

  return <>
    <PageHeader title={card.name} description={`${card.issuer} •••• ${card.last4}`} action={<Link to="/cards" className="btn-secondary !min-h-10 !px-3"><ArrowLeft size={18}/>กลับ</Link>}/>
    <MonthPicker value={month} onChange={setMonth}/>
    <div className="mt-4 rounded-3xl p-5 text-white shadow-lg" style={{ background: `linear-gradient(135deg, ${card.color}, #0f172a)` }}><p className="text-sm text-white/70">วงเงิน</p><MoneyText cents={card.limitCents} className="mt-1 block text-2xl font-extrabold"/><div className="mt-6 grid grid-cols-2 gap-4"><div><p className="text-xs text-white/70">ยอดรวมรอบนี้</p><MoneyText cents={totalCents} className="font-bold"/></div><div><p className="text-xs text-white/70">วงเงินคงเหลือประมาณ</p><MoneyText cents={Math.max(0, card.limitCents - totalCents)} className="font-bold"/></div></div><p className="mt-4 text-xs text-white/70">ตัดรอบวันที่ {card.statementDay} · ครบกำหนด {formatDateThai(calculateDueDate(month, card.dueDay, card.dueMonthOffset))}</p></div>
    <div className="mt-4 grid grid-cols-2 gap-2"><Link to={`/cards/${card.id}/edit`} className="btn-secondary text-sm"><Pencil size={17}/>แก้ไขบัตร</Link><button type="button" className="btn-secondary text-sm text-red-600" onClick={() => void remove()}><Trash2 size={17}/>ลบบัตร</button></div>
    <section className="mt-5 card"><h2 className="section-title">ใบแจ้งยอด {formatMonthThai(month)}</h2><div className="mt-4 space-y-3 text-sm"><div className="flex justify-between"><span>รายการจ่ายเต็ม</span><MoneyText cents={fullCents}/></div><div className="flex justify-between"><span>รายการประจำผ่านบัตร</span><MoneyText cents={recurringCents}/></div><div className="flex justify-between"><span>ยอดผ่อน</span><MoneyText cents={installmentCents}/></div><div className="border-t border-slate-200 pt-3 dark:border-slate-800"><div className="flex justify-between text-base font-bold"><span>ยอดรวม</span><MoneyText cents={totalCents}/></div></div><div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800"><p className="text-xs text-slate-500">สถานะ: {paid?.status === 'PAID' ? 'ชำระแล้ว' : paid?.status === 'PARTIAL' ? 'ชำระบางส่วน' : 'รอชำระ'}</p><div className="mt-3 grid grid-cols-2 gap-3"><div><label className="label" htmlFor="statementPaidAmount">ยอดที่ชำระแล้วรวม</label><input id="statementPaidAmount" className="input" type="number" min="0" step="0.01" value={paymentAmount} onChange={(event) => setPaymentAmount(event.target.value)}/></div><div><label className="label" htmlFor="statementAccount">บัญชีที่ใช้ชำระ</label><select id="statementAccount" className="input" value={paymentAccountId} onChange={(event) => setPaymentAccountId(event.target.value)}><option value="">ไม่ระบุ</option>{accounts.map((account) => <option key={account.id} value={account.id}>{account.name}</option>)}</select></div></div><button type="button" className="btn-primary mt-3 w-full" onClick={() => void saveStatementPayment()}><CheckCircle2 size={18}/>บันทึกการชำระใบแจ้งยอด</button></div><p className="rounded-xl bg-slate-50 p-3 text-xs text-slate-500 dark:bg-slate-800">รายการชำระบัตรถูกเก็บในตารางการชำระหนี้แยก จึงไม่ถูกนำไปหักเป็นค่าใช้จ่ายรอบที่สอง</p></div></section>
    <section className="mt-5"><h2 className="section-title mb-3">รายการในรอบบิล</h2><div className="space-y-3">{statementItems.map((item) => <article key={item.id} className="card flex items-center justify-between gap-3"><div><p className="font-semibold">{item.name}</p><p className="text-xs text-slate-500">{item.detail}</p></div><MoneyText cents={item.cents} className="font-bold"/></article>)}{statementItems.length === 0 && <EmptyState title="ไม่มีรายการในรอบบิลนี้"/>}</div></section>
    <section className="mt-5"><h2 className="section-title mb-3">รายการผ่อนของบัตร</h2><div className="space-y-3">{plans.map((plan) => <Link key={plan.id} to={`/installments/${plan.id}`} className="card flex items-center justify-between gap-3"><div><p className="font-semibold">{plan.name}</p><p className="text-xs text-slate-500">{plan.totalInstallments} งวด · สิ้นสุด {formatMonthThai(plan.endMonth)}</p></div><span aria-hidden>›</span></Link>)}{plans.length === 0 && <EmptyState title="ไม่มีรายการผ่อนของบัตรนี้"/>}</div></section>
    <section className="mt-5"><h2 className="section-title mb-3">ประวัติการชำระ</h2><div className="space-y-3">{payments.map((item) => <article key={item.id} className="card flex justify-between gap-3"><div><p className="font-semibold">{formatMonthThai(item.statementMonth)}</p><p className="text-xs text-slate-500">{item.paidAt ? `ชำระ ${formatDateThai(item.paidAt)} · ${item.status === 'PARTIAL' ? 'บางส่วน' : 'ครบแล้ว'}` : 'ยังไม่ชำระ'}</p></div><MoneyText cents={item.paidAmountCents} className="font-bold"/></article>)}{payments.length === 0 && <EmptyState title="ยังไม่มีประวัติการชำระ"/>}</div></section>
  </>;
}

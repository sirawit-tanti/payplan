import { zodResolver } from '@hookform/resolvers/zod';
import { useLiveQuery } from 'dexie-react-hooks';
import { ArrowLeft, Save } from 'lucide-react';
import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { z } from 'zod';
import { PageHeader } from '../components/AppLayout';
import { useToast } from '../components/Toast';
import { db } from '../db/database';
import type { MonthKey } from '../types/models';
import { clampDayInMonth, currentMonthKey, monthKeyToDate } from '../utils/date';
import { createId, nowIso } from '../utils/id';
import { bahtToSatang, satangToBaht } from '../utils/money';
import { paymentMethodLabels, transactionTypeLabels, necessityLabels } from '../utils/labels';
import { frequencyLabels } from './sharedLabels';
import { createRecurringOccurrence, recurringRuleOccursInMonth } from '../services/recurringService';
import { format, subDays } from 'date-fns';

const schema = z.object({
  name: z.string().min(1), type: z.enum(['INCOME', 'EXPENSE', 'SAVING', 'INVESTMENT']), amount: z.coerce.number().positive(), dayOfMonth: z.coerce.number().int().min(1).max(31),
  startDate: z.string().min(1), endDate: z.string().optional(), frequency: z.enum(['MONTHLY', 'EVERY_2_MONTHS', 'EVERY_3_MONTHS', 'EVERY_6_MONTHS', 'YEARLY']), categoryId: z.string().optional(),
  paymentMethod: z.enum(['CASH', 'BANK', 'EWALLET', 'CREDIT_CARD']), accountId: z.string().optional(), creditCardId: z.string().optional(),
  isActive: z.boolean(), necessity: z.enum(['ESSENTIAL', 'SHOULD_PAY', 'REDUCIBLE', 'NON_ESSENTIAL']), notes: z.string().optional(), targetMonth: z.string().regex(/^\d{4}-\d{2}$/)
});
type Values = z.infer<typeof schema>;
export function RecurringFormPage() {
  const { id } = useParams(); const [params] = useSearchParams(); const scope = params.get('scope') ?? 'ALL'; const requestedMonth = params.get('month') ?? currentMonthKey(); const navigate = useNavigate(); const { showToast } = useToast();
  const rule = useLiveQuery(() => id ? db.recurringRules.get(id) : undefined, [id]);
  const categories = useLiveQuery(() => db.categories.filter((item) => item.isActive).toArray(), [], []); const accounts = useLiveQuery(() => db.accounts.filter((item) => item.isActive).toArray(), [], []); const cards = useLiveQuery(() => db.creditCards.filter((item) => item.isActive).toArray(), [], []);
  const { register, handleSubmit, reset, watch, formState: { isSubmitting } } = useForm<Values>({ resolver: zodResolver(schema), defaultValues: { name: '', type: 'EXPENSE', amount: 0, dayOfMonth: 1, startDate: `${currentMonthKey()}-01`, endDate: '', frequency: 'MONTHLY', paymentMethod: 'BANK', isActive: true, necessity: 'ESSENTIAL', targetMonth: requestedMonth, notes: '' } });
  useEffect(() => { if (rule) reset({ name: rule.name, type: rule.type, amount: satangToBaht(rule.estimatedAmountCents), dayOfMonth: rule.dayOfMonth, startDate: rule.startDate, endDate: rule.endDate ?? '', frequency: rule.frequency, categoryId: rule.categoryId, paymentMethod: rule.paymentMethod, accountId: rule.accountId, creditCardId: rule.creditCardId, isActive: rule.isActive, necessity: rule.necessity, notes: rule.notes, targetMonth: requestedMonth }); }, [rule, reset, requestedMonth]);
  const paymentMethod = watch('paymentMethod');
  const submit = async (values: Values) => {
    const now = nowIso();
    const payload = { name: values.name, type: values.type, estimatedAmountCents: bahtToSatang(values.amount), dayOfMonth: values.dayOfMonth, startDate: values.startDate, endDate: values.endDate || undefined, frequency: values.frequency, categoryId: values.categoryId || undefined, paymentMethod: values.paymentMethod, accountId: values.accountId || undefined, creditCardId: values.creditCardId || undefined, isActive: values.isActive, necessity: values.necessity, notes: values.notes || undefined, updatedAt: now };
    if (!id) { await db.recurringRules.add({ ...payload, id: createId(), createdAt: now }); showToast('เพิ่มรายการประจำแล้ว'); navigate('/recurring'); return; }
    if (!rule) throw new Error('ไม่พบรายการประจำ');
    const targetMonth = values.targetMonth as MonthKey;
    if (scope === 'MONTH') {
      if (!recurringRuleOccursInMonth(rule, targetMonth)) throw new Error('รายการนี้ไม่เกิดในเดือนที่เลือก');
      const existing = await db.recurringOccurrences.where('[recurringRuleId+monthKey]').equals([id, targetMonth]).first();
      const occurrence = existing ?? createRecurringOccurrence(rule, targetMonth);
      await db.recurringOccurrences.put({ ...occurrence, actualAmountCents: payload.estimatedAmountCents, dueDate: clampDayInMonth(targetMonth, values.dayOfMonth), categoryId: payload.categoryId, paymentMethod: payload.paymentMethod, accountId: payload.accountId, creditCardId: payload.creditCardId, notes: payload.notes, updatedAt: now });
      showToast('แก้ไขเฉพาะเดือนที่เลือกแล้ว');
    } else if (scope === 'FROM_MONTH') {
      const endDate = format(subDays(monthKeyToDate(targetMonth), 1), 'yyyy-MM-dd');
      await db.transaction('rw', db.recurringRules, async () => {
        await db.recurringRules.update(id, { endDate, updatedAt: now });
        await db.recurringRules.add({ ...payload, id: createId(), startDate: `${targetMonth}-01`, createdAt: now });
      });
      showToast('สร้างกฎใหม่ตั้งแต่เดือนที่เลือกแล้ว');
    } else { await db.recurringRules.update(id, payload); showToast('แก้ไขรายการประจำทั้งหมดแล้ว'); }
    navigate('/recurring');
  };
  const title = !id ? 'เพิ่มรายการประจำ' : scope === 'MONTH' ? 'แก้ไขเฉพาะเดือน' : scope === 'FROM_MONTH' ? 'แก้ไขตั้งแต่เดือนนี้' : 'แก้ไขทั้งรายการประจำ';
  return <><PageHeader title={title} action={<Link to="/recurring" className="btn-secondary !min-h-10 !px-3"><ArrowLeft size={18}/>กลับ</Link>}/><form className="space-y-4" onSubmit={handleSubmit(submit)}>{id && scope !== 'ALL' && <div className="card"><label className="label" htmlFor="targetMonth">เดือนที่ใช้การแก้ไข</label><input id="targetMonth" className="input" type="month" {...register('targetMonth')}/><p className="mt-2 text-xs text-slate-500">{scope === 'MONTH' ? 'แก้ยอดจริงและข้อมูลของเดือนนี้เท่านั้น' : 'ปิดกฎเดิมก่อนเดือนนี้ แล้วสร้างกฎใหม่ตั้งแต่เดือนนี้'}</p></div>}<div className="card space-y-4"><div><label className="label" htmlFor="name">ชื่อรายการ</label><input id="name" className="input" {...register('name')}/></div><div className="grid grid-cols-2 gap-3"><div><label className="label" htmlFor="type">ประเภท</label><select id="type" className="input" {...register('type')}>{Object.entries(transactionTypeLabels).map(([v,l]) => <option key={v} value={v}>{l}</option>)}</select></div><div><label className="label" htmlFor="amount">ยอดประมาณ (บาท)</label><input id="amount" className="input" type="number" step="0.01" {...register('amount')}/></div></div><div className="grid grid-cols-2 gap-3"><div><label className="label" htmlFor="dayOfMonth">วันที่ของเดือน</label><input id="dayOfMonth" className="input" type="number" min="1" max="31" {...register('dayOfMonth')}/></div><div><label className="label" htmlFor="frequency">ความถี่</label><select id="frequency" className="input" {...register('frequency')}>{Object.entries(frequencyLabels).map(([v,l]) => <option key={v} value={v}>{l}</option>)}</select></div></div>{scope !== 'MONTH' && <div className="grid grid-cols-2 gap-3"><div><label className="label" htmlFor="startDate">วันที่เริ่ม</label><input id="startDate" className="input" type="date" {...register('startDate')}/></div><div><label className="label" htmlFor="endDate">วันที่สิ้นสุด</label><input id="endDate" className="input" type="date" {...register('endDate')}/></div></div>}<div><label className="label" htmlFor="categoryId">หมวดหมู่</label><select id="categoryId" className="input" {...register('categoryId')}><option value="">ไม่ระบุ</option>{categories.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select></div></div><div className="card space-y-4"><div><label className="label" htmlFor="paymentMethod">ช่องทาง</label><select id="paymentMethod" className="input" {...register('paymentMethod')}>{Object.entries(paymentMethodLabels).map(([v,l]) => <option key={v} value={v}>{l}</option>)}</select></div>{(paymentMethod === 'BANK' || paymentMethod === 'EWALLET') && <div><label className="label" htmlFor="accountId">บัญชี</label><select id="accountId" className="input" {...register('accountId')}><option value="">ไม่ระบุ</option>{accounts.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select></div>}{paymentMethod === 'CREDIT_CARD' && <div><label className="label" htmlFor="creditCardId">บัตรเครดิต</label><select id="creditCardId" className="input" {...register('creditCardId')}><option value="">เลือกบัตร</option>{cards.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select></div>}<div><label className="label" htmlFor="necessity">ความจำเป็น</label><select id="necessity" className="input" {...register('necessity')}>{Object.entries(necessityLabels).map(([v,l]) => <option key={v} value={v}>{l}</option>)}</select></div><label className="flex min-h-11 items-center gap-3"><input type="checkbox" className="h-5 w-5" {...register('isActive')}/><span>เปิดใช้งาน</span></label><div><label className="label" htmlFor="notes">หมายเหตุ</label><textarea id="notes" className="input" rows={3} {...register('notes')}/></div></div><button type="submit" className="btn-primary sticky bottom-24 w-full" disabled={isSubmitting}><Save size={19}/>บันทึกรายการประจำ</button></form></>;
}

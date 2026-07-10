import { zodResolver } from '@hookform/resolvers/zod';
import { useLiveQuery } from 'dexie-react-hooks';
import { ArrowLeft, Save } from 'lucide-react';
import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { z } from 'zod';
import { PageHeader } from '../components/AppLayout';
import { useToast } from '../components/Toast';
import { db } from '../db/database';
import type { MonthKey, PaymentMethod, TransactionType } from '../types/models';
import { calculateBillingMonth, calculatePaymentMonth, currentMonthKey, todayBangkok } from '../utils/date';
import { createId, nowIso } from '../utils/id';
import { bahtToSatang, satangToBaht } from '../utils/money';
import { necessityLabels, paymentMethodLabels, statusLabels, transactionTypeLabels } from '../utils/labels';

const formSchema = z.object({
  name: z.string().min(1, 'กรุณากรอกชื่อรายการ'),
  type: z.enum(['INCOME', 'EXPENSE', 'SAVING', 'INVESTMENT']),
  amount: z.coerce.number().positive('จำนวนเงินต้องมากกว่า 0'),
  date: z.string().min(1), monthKey: z.string().regex(/^\d{4}-\d{2}$/), categoryId: z.string().optional(),
  paymentMethod: z.enum(['CASH', 'BANK', 'EWALLET', 'CREDIT_CARD']), accountId: z.string().optional(), creditCardId: z.string().optional(),
  status: z.enum(['PLANNED', 'PENDING', 'PAID', 'PARTIAL', 'OVERDUE', 'SKIPPED', 'CANCELLED']),
  necessity: z.enum(['ESSENTIAL', 'SHOULD_PAY', 'REDUCIBLE', 'NON_ESSENTIAL']), merchant: z.string().optional(), notes: z.string().optional(),
  billingMonth: z.string().optional(), paymentMonth: z.string().optional()
}).superRefine((data, context) => {
  if (data.paymentMethod === 'CREDIT_CARD' && !data.creditCardId) context.addIssue({ code: 'custom', path: ['creditCardId'], message: 'กรุณาเลือกบัตรเครดิต' });
  if ((data.paymentMethod === 'BANK' || data.paymentMethod === 'EWALLET') && !data.accountId) context.addIssue({ code: 'custom', path: ['accountId'], message: 'กรุณาเลือกบัญชี' });
});
type FormValues = z.infer<typeof formSchema>;

export function TransactionFormPage() {
  const navigate = useNavigate(); const { showToast } = useToast(); const [params] = useSearchParams(); const editId = params.get('id');
  const item = useLiveQuery(() => editId ? db.transactions.get(editId) : undefined, [editId]);
  const categories = useLiveQuery(() => db.categories.filter((item) => item.isActive).toArray(), [], []);
  const accounts = useLiveQuery(() => db.accounts.filter((item) => item.isActive).toArray(), [], []);
  const cards = useLiveQuery(() => db.creditCards.filter((item) => item.isActive).toArray(), [], []);
  const today = todayBangkok(); const month = currentMonthKey();
  const { register, handleSubmit, watch, reset, setValue, formState: { errors, isSubmitting } } = useForm<FormValues>({
    resolver: zodResolver(formSchema), defaultValues: { name: '', type: 'EXPENSE', amount: 0, date: today, monthKey: month, paymentMethod: 'BANK', status: 'PENDING', necessity: 'ESSENTIAL', notes: '' }
  });
  const paymentMethod = watch('paymentMethod'); const selectedCardId = watch('creditCardId'); const date = watch('date');
  useEffect(() => { if (item) reset({ name: item.name, type: item.type, amount: satangToBaht(item.amountCents), date: item.date, monthKey: item.monthKey, categoryId: item.categoryId, paymentMethod: item.paymentMethod, accountId: item.accountId, creditCardId: item.creditCardId, status: item.status, necessity: item.necessity, merchant: item.merchant, notes: item.notes, billingMonth: item.billingMonth, paymentMonth: item.paymentMonth }); }, [item, reset]);
  useEffect(() => {
    if (paymentMethod !== 'CREDIT_CARD' || !selectedCardId || !date) return;
    const card = cards.find((entry) => entry.id === selectedCardId); if (!card) return;
    const billingMonth = calculateBillingMonth(date, card.statementDay); setValue('billingMonth', billingMonth); setValue('paymentMonth', calculatePaymentMonth(billingMonth, card.dueMonthOffset));
  }, [paymentMethod, selectedCardId, date, cards, setValue]);
  const onSubmit = async (values: FormValues) => {
    const now = nowIso(); const data = { name: values.name, type: values.type as TransactionType, amountCents: bahtToSatang(values.amount), date: values.date, monthKey: values.monthKey as MonthKey, categoryId: values.categoryId || undefined, paymentMethod: values.paymentMethod as PaymentMethod, accountId: values.accountId || undefined, creditCardId: values.creditCardId || undefined, status: values.status, necessity: values.necessity, merchant: values.merchant || undefined, notes: values.notes || undefined, billingMonth: values.paymentMethod === 'CREDIT_CARD' ? values.billingMonth as MonthKey : undefined, paymentMonth: values.paymentMethod === 'CREDIT_CARD' ? values.paymentMonth as MonthKey : undefined, updatedAt: now };
    if (editId) await db.transactions.update(editId, data); else await db.transactions.add({ ...data, id: createId(), createdAt: now });
    showToast(editId ? 'บันทึกการแก้ไขแล้ว' : 'เพิ่มรายการแล้ว'); navigate('/planner');
  };
  const fieldError = (name: keyof FormValues) => errors[name]?.message ? <p className="mt-1 text-xs text-red-600">{String(errors[name]?.message)}</p> : null;
  return <>
    <PageHeader title={editId ? 'แก้ไขรายการ' : 'เพิ่มรายการ'} description="รายรับ ค่าใช้จ่าย เงินออม หรือเงินลงทุน" action={<Link to="/planner" className="btn-secondary !min-h-10 !px-3"><ArrowLeft size={18}/>กลับ</Link>}/>
    <form className="space-y-4" onSubmit={handleSubmit(onSubmit)}>
      <div className="card space-y-4"><div><label className="label" htmlFor="name">ชื่อรายการ</label><input id="name" className="input" {...register('name')}/>{fieldError('name')}</div>
      <div className="grid grid-cols-2 gap-3"><div><label className="label" htmlFor="type">ประเภท</label><select id="type" className="input" {...register('type')}>{Object.entries(transactionTypeLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></div><div><label className="label" htmlFor="amount">จำนวนเงิน (บาท)</label><input id="amount" className="input" type="number" step="0.01" inputMode="decimal" {...register('amount')}/>{fieldError('amount')}</div></div>
      <div className="grid grid-cols-2 gap-3"><div><label className="label" htmlFor="date">วันที่</label><input id="date" className="input" type="date" {...register('date')}/></div><div><label className="label" htmlFor="monthKey">เดือนที่คำนวณ</label><input id="monthKey" className="input" type="month" {...register('monthKey')}/></div></div>
      <div><label className="label" htmlFor="categoryId">หมวดหมู่</label><select id="categoryId" className="input" {...register('categoryId')}><option value="">ไม่ระบุ</option>{categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}</select></div></div>
      <div className="card space-y-4"><div><label className="label" htmlFor="paymentMethod">ช่องทางการชำระ</label><select id="paymentMethod" className="input" {...register('paymentMethod')}>{Object.entries(paymentMethodLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></div>
      {(paymentMethod === 'BANK' || paymentMethod === 'EWALLET') && <div><label className="label" htmlFor="accountId">บัญชี</label><select id="accountId" className="input" {...register('accountId')}><option value="">เลือกบัญชี</option>{accounts.map((account) => <option key={account.id} value={account.id}>{account.name}</option>)}</select>{fieldError('accountId')}</div>}
      {paymentMethod === 'CREDIT_CARD' && <><div><label className="label" htmlFor="creditCardId">บัตรเครดิต</label><select id="creditCardId" className="input" {...register('creditCardId')}><option value="">เลือกบัตร</option>{cards.map((card) => <option key={card.id} value={card.id}>{card.name} •••• {card.last4}</option>)}</select>{fieldError('creditCardId')}</div><div className="grid grid-cols-2 gap-3"><div><label className="label" htmlFor="billingMonth">เดือนเข้ารอบบิล</label><input id="billingMonth" className="input" type="month" {...register('billingMonth')}/></div><div><label className="label" htmlFor="paymentMonth">เดือนที่ชำระ</label><input id="paymentMonth" className="input" type="month" {...register('paymentMonth')}/></div></div><div><label className="label" htmlFor="merchant">ร้านค้า</label><input id="merchant" className="input" {...register('merchant')}/></div></>}
      <div className="grid grid-cols-2 gap-3"><div><label className="label" htmlFor="status">สถานะ</label><select id="status" className="input" {...register('status')}>{Object.entries(statusLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></div><div><label className="label" htmlFor="necessity">ความจำเป็น</label><select id="necessity" className="input" {...register('necessity')}>{Object.entries(necessityLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></div></div>
      <div><label className="label" htmlFor="notes">หมายเหตุ</label><textarea id="notes" rows={3} className="input" {...register('notes')}/></div></div>
      <button type="submit" className="btn-primary sticky bottom-24 w-full" disabled={isSubmitting}><Save size={19}/>{isSubmitting ? 'กำลังบันทึก...' : 'บันทึกรายการ'}</button>
    </form>
  </>;
}

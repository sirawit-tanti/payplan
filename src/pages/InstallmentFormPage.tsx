import { zodResolver } from '@hookform/resolvers/zod';
import { useLiveQuery } from 'dexie-react-hooks';
import { ArrowLeft, Save } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router-dom';
import { z } from 'zod';
import { PageHeader } from '../components/AppLayout';
import { useToast } from '../components/Toast';
import { db } from '../db/database';
import type { MonthKey } from '../types/models';
import { calculateInstallmentEndMonth, generateInstallmentSchedules } from '../services/installmentService';
import { createId, nowIso } from '../utils/id';
import { bahtToSatang } from '../utils/money';
import { currentMonthKey, todayBangkok } from '../utils/date';

const schema = z.object({
  name: z.string().min(1), fullPrice: z.coerce.number().positive(), financedAmount: z.coerce.number().positive(), downPayment: z.coerce.number().min(0), purchaseDate: z.string().min(1),
  creditCardId: z.string().uuid('กรุณาเลือกบัตรเครดิต'), categoryId: z.string().optional(), totalInstallments: z.coerce.number().int().min(1).max(120),
  startMonth: z.string().regex(/^\d{4}-\d{2}$/), interest: z.coerce.number().min(0), fee: z.coerce.number().min(0), customAmounts: z.string().optional(), notes: z.string().optional()
});
type Values = z.infer<typeof schema>;
export function InstallmentFormPage() {
  const navigate = useNavigate(); const { showToast } = useToast(); const cards = useLiveQuery(() => db.creditCards.filter((item) => item.isActive).toArray(), [], []); const categories = useLiveQuery(() => db.categories.filter((item) => item.isActive).toArray(), [], []);
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<Values>({ resolver: zodResolver(schema), defaultValues: { name: '', fullPrice: 0, financedAmount: 0, downPayment: 0, purchaseDate: todayBangkok(), creditCardId: '', categoryId: '', totalInstallments: 6, startMonth: currentMonthKey(), interest: 0, fee: 0, customAmounts: '', notes: '' } });
  const submit = async (values: Values) => {
    const id = createId(); const now = nowIso(); const totalCents = bahtToSatang(values.financedAmount + values.interest + values.fee);
    const customAmountsCents = values.customAmounts?.trim() ? values.customAmounts.split(',').map((value) => bahtToSatang(value.trim())) : undefined;
    const schedules = generateInstallmentSchedules({ installmentPlanId: id, totalAmountCents: totalCents, totalInstallments: values.totalInstallments, startMonth: values.startMonth as MonthKey, customAmountsCents });
    const endMonth = calculateInstallmentEndMonth(values.startMonth as MonthKey, values.totalInstallments);
    await db.transaction('rw', db.installmentPlans, db.installmentSchedules, async () => {
      await db.installmentPlans.add({ id, name: values.name, fullPriceCents: bahtToSatang(values.fullPrice), financedAmountCents: bahtToSatang(values.financedAmount), downPaymentCents: bahtToSatang(values.downPayment), purchaseDate: values.purchaseDate, creditCardId: values.creditCardId, categoryId: values.categoryId || undefined, totalInstallments: values.totalInstallments, standardInstallmentCents: schedules[0]?.amountCents ?? 0, startMonth: values.startMonth as MonthKey, endMonth, interestCents: bahtToSatang(values.interest), feeCents: bahtToSatang(values.fee), status: 'ACTIVE', notes: values.notes || undefined, createdAt: now, updatedAt: now });
      await db.installmentSchedules.bulkAdd(schedules);
    });
    showToast('เพิ่มแผนผ่อนและสร้างตารางงวดแล้ว'); navigate('/installments');
  };
  return <><PageHeader title="เพิ่มรายการผ่อน" description="ระบบจะกระจายเศษสตางค์ไปยังงวดสุดท้าย" action={<Link to="/installments" className="btn-secondary !min-h-10 !px-3"><ArrowLeft size={18}/>กลับ</Link>}/><form className="space-y-4" onSubmit={handleSubmit(submit)}><div className="card space-y-4"><div><label className="label" htmlFor="name">ชื่อสินค้า</label><input id="name" className="input" {...register('name')}/></div><div className="grid grid-cols-2 gap-3"><div><label className="label" htmlFor="fullPrice">ราคาเต็ม</label><input id="fullPrice" className="input" type="number" step="0.01" {...register('fullPrice')}/></div><div><label className="label" htmlFor="financedAmount">ยอดที่นำมาผ่อน</label><input id="financedAmount" className="input" type="number" step="0.01" {...register('financedAmount')}/></div></div><div className="grid grid-cols-2 gap-3"><div><label className="label" htmlFor="downPayment">เงินดาวน์</label><input id="downPayment" className="input" type="number" step="0.01" {...register('downPayment')}/></div><div><label className="label" htmlFor="purchaseDate">วันที่ซื้อ</label><input id="purchaseDate" className="input" type="date" {...register('purchaseDate')}/></div></div><div><label className="label" htmlFor="creditCardId">บัตรเครดิต</label><select id="creditCardId" className="input" {...register('creditCardId')}><option value="">เลือกบัตร</option>{cards.map((item) => <option key={item.id} value={item.id}>{item.name} •••• {item.last4}</option>)}</select>{errors.creditCardId && <p className="mt-1 text-xs text-red-600">{errors.creditCardId.message}</p>}</div><div><label className="label" htmlFor="categoryId">หมวดหมู่</label><select id="categoryId" className="input" {...register('categoryId')}><option value="">ไม่ระบุ</option>{categories.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select></div></div><div className="card space-y-4"><div className="grid grid-cols-2 gap-3"><div><label className="label" htmlFor="totalInstallments">จำนวนงวด</label><input id="totalInstallments" className="input" type="number" min="1" max="120" {...register('totalInstallments')}/></div><div><label className="label" htmlFor="startMonth">เดือนเริ่มชำระ</label><input id="startMonth" className="input" type="month" {...register('startMonth')}/></div></div><div className="grid grid-cols-2 gap-3"><div><label className="label" htmlFor="interest">ดอกเบี้ยรวม</label><input id="interest" className="input" type="number" step="0.01" {...register('interest')}/></div><div><label className="label" htmlFor="fee">ค่าธรรมเนียมรวม</label><input id="fee" className="input" type="number" step="0.01" {...register('fee')}/></div></div><div><label className="label" htmlFor="customAmounts">ยอดแต่ละงวดเอง (ไม่บังคับ)</label><input id="customAmounts" className="input" placeholder="เช่น 1000,1000,999.99" {...register('customAmounts')}/><p className="mt-1 text-xs text-slate-500">ถ้ากรอก ต้องมีจำนวนยอดเท่ากับจำนวนงวด และยอดรวมต้องตรงกับยอดผ่อน + ดอกเบี้ย + ค่าธรรมเนียม</p></div><div><label className="label" htmlFor="notes">หมายเหตุ</label><textarea id="notes" className="input" rows={3} {...register('notes')}/></div></div><button type="submit" className="btn-primary sticky bottom-24 w-full" disabled={isSubmitting}><Save size={19}/>สร้างตารางผ่อน</button></form></>;
}

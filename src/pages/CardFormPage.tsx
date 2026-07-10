import { zodResolver } from '@hookform/resolvers/zod';
import { useLiveQuery } from 'dexie-react-hooks';
import { ArrowLeft, Save } from 'lucide-react';
import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { z } from 'zod';
import { PageHeader } from '../components/AppLayout';
import { useToast } from '../components/Toast';
import { db } from '../db/database';
import { createId, nowIso } from '../utils/id';
import { bahtToSatang, satangToBaht } from '../utils/money';

const schema = z.object({
  name: z.string().min(1, 'กรุณากรอกชื่อบัตร'), issuer: z.string().min(1, 'กรุณากรอกธนาคารหรือผู้ออกบัตร'),
  last4: z.string().regex(/^\d{4}$/, 'กรอกตัวเลข 4 หลัก'), limit: z.coerce.number().positive('วงเงินต้องมากกว่า 0'),
  statementDay: z.coerce.number().int().min(1).max(31), dueDay: z.coerce.number().int().min(1).max(31), dueMonthOffset: z.coerce.number().int().min(0).max(1),
  color: z.string().min(1), isActive: z.boolean(), notes: z.string().optional()
});
type Values = z.infer<typeof schema>;
export function CardFormPage() {
  const { id } = useParams(); const isEdit = Boolean(id); const navigate = useNavigate(); const { showToast } = useToast();
  const card = useLiveQuery(() => id ? db.creditCards.get(id) : undefined, [id]);
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<Values>({ resolver: zodResolver(schema), defaultValues: { name: '', issuer: '', last4: '', limit: 50000, statementDay: 20, dueDay: 10, dueMonthOffset: 1, color: '#0f766e', isActive: true, notes: '' } });
  useEffect(() => { if (card) reset({ name: card.name, issuer: card.issuer, last4: card.last4, limit: satangToBaht(card.limitCents), statementDay: card.statementDay, dueDay: card.dueDay, dueMonthOffset: card.dueMonthOffset, color: card.color, isActive: card.isActive, notes: card.notes }); }, [card, reset]);
  const submit = async (values: Values) => { const now = nowIso(); const data = { ...values, dueMonthOffset: values.dueMonthOffset as 0 | 1, limitCents: bahtToSatang(values.limit), updatedAt: now }; const { limit: _limit, ...payload } = data; void _limit; if (id) await db.creditCards.update(id, payload); else await db.creditCards.add({ ...payload, id: createId(), createdAt: now }); showToast(isEdit ? 'แก้ไขบัตรแล้ว' : 'เพิ่มบัตรแล้ว'); navigate('/cards'); };
  return <><PageHeader title={isEdit ? 'แก้ไขบัตรเครดิต' : 'เพิ่มบัตรเครดิต'} action={<Link to={id ? `/cards/${id}` : '/cards'} className="btn-secondary !min-h-10 !px-3"><ArrowLeft size={18}/>กลับ</Link>}/><form className="space-y-4" onSubmit={handleSubmit(submit)}><div className="card space-y-4"><div><label className="label" htmlFor="name">ชื่อเรียกบัตร</label><input id="name" className="input" {...register('name')}/>{errors.name && <p className="mt-1 text-xs text-red-600">{errors.name.message}</p>}</div><div><label className="label" htmlFor="issuer">ธนาคารหรือผู้ออกบัตร</label><input id="issuer" className="input" {...register('issuer')}/></div><div className="grid grid-cols-2 gap-3"><div><label className="label" htmlFor="last4">เลขท้าย 4 หลัก</label><input id="last4" className="input" inputMode="numeric" maxLength={4} {...register('last4')}/>{errors.last4 && <p className="mt-1 text-xs text-red-600">{errors.last4.message}</p>}</div><div><label className="label" htmlFor="limit">วงเงิน (บาท)</label><input id="limit" className="input" type="number" step="0.01" {...register('limit')}/></div></div><div className="grid grid-cols-2 gap-3"><div><label className="label" htmlFor="statementDay">วันตัดรอบ</label><input id="statementDay" className="input" type="number" min="1" max="31" {...register('statementDay')}/></div><div><label className="label" htmlFor="dueDay">วันครบกำหนด</label><input id="dueDay" className="input" type="number" min="1" max="31" {...register('dueDay')}/></div></div><div><label className="label" htmlFor="dueMonthOffset">ครบกำหนดในเดือน</label><select id="dueMonthOffset" className="input" {...register('dueMonthOffset')}><option value="0">เดือนเดียวกับรอบบิล</option><option value="1">เดือนถัดจากรอบบิล</option></select></div><div><label className="label" htmlFor="color">สีประจำบัตร</label><input id="color" className="h-12 w-full rounded-xl border border-slate-300 bg-white p-1 dark:border-slate-700 dark:bg-slate-950" type="color" {...register('color')}/></div><label className="flex min-h-11 items-center gap-3"><input type="checkbox" className="h-5 w-5" {...register('isActive')}/><span>เปิดใช้งานบัตรนี้</span></label><div><label className="label" htmlFor="notes">หมายเหตุ</label><textarea id="notes" className="input" rows={3} {...register('notes')}/></div></div><button type="submit" className="btn-primary sticky bottom-24 w-full" disabled={isSubmitting}><Save size={19}/>บันทึกบัตรเครดิต</button></form></>;
}

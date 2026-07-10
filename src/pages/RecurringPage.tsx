import { useLiveQuery } from 'dexie-react-hooks';
import { CalendarRange, Pencil, Plus, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { PageHeader } from '../components/AppLayout';
import { EmptyState } from '../components/EmptyState';
import { MoneyText } from '../components/MoneyText';
import { db } from '../db/database';
import { deleteRecurringRule } from '../services/repository';
import { frequencyLabels } from './sharedLabels';
import { formatDateThai } from '../utils/date';
import { transactionTypeLabels } from '../utils/labels';
import { useToast } from '../components/Toast';

export function RecurringPage() {
  const { showToast } = useToast();
  const rules = useLiveQuery(() => db.recurringRules.toArray(), [], []);
  const categories = useLiveQuery(() => db.categories.toArray(), [], []);
  const categoryMap = new Map(categories.map((item) => [item.id, item.name]));
  const remove = async (id: string) => { if (!confirm('ลบรายการประจำและรายการรายเดือนที่สร้างจากกฎนี้หรือไม่?')) return; await deleteRecurringRule(id); showToast('ลบรายการประจำแล้ว'); };
  return <><PageHeader title="รายการประจำ" description="ระบบสร้าง Occurrence แยกในแต่ละเดือน เพื่อเก็บยอดจริงโดยไม่กระทบเดือนอื่น" action={<Link to="/recurring/new" className="btn-primary !min-h-10 !px-3"><Plus size={18}/>เพิ่ม</Link>}/>{rules.length === 0 ? <EmptyState title="ยังไม่มีรายการประจำ" description="เพิ่มเงินเดือน ค่าบ้าน ค่าไฟ หรือ Subscription ที่เกิดซ้ำ"/> : <div className="space-y-3">{rules.map((rule) => <article key={rule.id} className="card"><div className="flex items-start justify-between gap-3"><div><span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${rule.type === 'INCOME' ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200'}`}>{transactionTypeLabels[rule.type]}</span><h2 className="mt-2 font-bold">{rule.name}</h2><p className="mt-1 text-xs text-slate-500">{categoryMap.get(rule.categoryId ?? '') ?? 'ไม่ระบุ'} · {frequencyLabels[rule.frequency]} · วันที่ {rule.dayOfMonth}</p><p className="mt-1 text-xs text-slate-500">เริ่ม {formatDateThai(rule.startDate)}{rule.endDate ? ` ถึง ${formatDateThai(rule.endDate)}` : ''}</p></div><MoneyText cents={rule.estimatedAmountCents} className="font-bold"/></div><div className="mt-4 flex flex-wrap gap-2"><Link className="btn-secondary !min-h-9 !px-3 text-xs" to={`/recurring/${rule.id}/edit?scope=ALL`}><Pencil size={15}/>ทั้งรายการ</Link><Link className="btn-secondary !min-h-9 !px-3 text-xs" to={`/recurring/${rule.id}/edit?scope=MONTH`}><CalendarRange size={15}/>เฉพาะเดือนนี้</Link><Link className="btn-secondary !min-h-9 !px-3 text-xs" to={`/recurring/${rule.id}/edit?scope=FROM_MONTH`}><CalendarRange size={15}/>ตั้งแต่เดือนนี้</Link><button type="button" className="ml-auto grid h-9 w-9 place-items-center rounded-xl bg-red-50 text-red-600 dark:bg-red-950" onClick={() => void remove(rule.id)}><Trash2 size={17}/></button></div></article>)}</div>}</>;
}

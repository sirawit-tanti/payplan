import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { MonthKey } from '../types/models';
import { addMonthsToKey, formatMonthThai } from '../utils/date';

export function MonthPicker({ value, onChange }: { value: MonthKey; onChange: (value: MonthKey) => void }) {
  return <div className="flex items-center justify-between rounded-2xl bg-white p-2 ring-1 ring-slate-200 dark:bg-slate-900 dark:ring-slate-800">
    <button type="button" aria-label="เดือนก่อนหน้า" className="grid min-h-11 min-w-11 place-items-center rounded-xl active:bg-slate-100 dark:active:bg-slate-800" onClick={() => onChange(addMonthsToKey(value, -1))}><ChevronLeft /></button>
    <label className="relative text-center font-bold"><span>{formatMonthThai(value)}</span><input className="absolute inset-0 cursor-pointer opacity-0" type="month" value={value} onChange={(event) => onChange(event.target.value as MonthKey)} /></label>
    <button type="button" aria-label="เดือนถัดไป" className="grid min-h-11 min-w-11 place-items-center rounded-xl active:bg-slate-100 dark:active:bg-slate-800" onClick={() => onChange(addMonthsToKey(value, 1))}><ChevronRight /></button>
  </div>;
}

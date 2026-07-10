import { BarChart3, CalendarDays, CirclePlus, CreditCard, Home, MoreHorizontal, WifiOff } from 'lucide-react';
import { NavLink, Outlet } from 'react-router-dom';
import { useOnlineStatus } from '../hooks/useOnlineStatus';
import { PwaUpdatePrompt } from './PwaUpdatePrompt';

const navItems = [
  { to: '/', label: 'หน้าหลัก', icon: Home },
  { to: '/planner', label: 'แผนรายเดือน', icon: CalendarDays },
  { to: '/add', label: 'เพิ่ม', icon: CirclePlus, center: true },
  { to: '/cards', label: 'บัตรเครดิต', icon: CreditCard },
  { to: '/more', label: 'เพิ่มเติม', icon: MoreHorizontal }
];

export function AppLayout() {
  const online = useOnlineStatus();
  return <div className="page-shell">
    {!online && <div className="safe-top sticky top-0 z-30 flex items-center justify-center gap-2 bg-amber-500 px-3 pb-2 text-sm font-semibold text-slate-950"><WifiOff size={16}/>กำลังใช้งานแบบออฟไลน์</div>}
    <main className="mx-auto w-full max-w-3xl px-4 pb-4"><Outlet /></main>
    <nav className="safe-bottom fixed bottom-0 left-0 right-0 z-40 border-t border-slate-200 bg-white/95 px-2 pt-2 backdrop-blur dark:border-slate-800 dark:bg-slate-950/95">
      <div className="mx-auto grid max-w-3xl grid-cols-5 items-end">
        {navItems.map(({ to, label, icon: Icon, center }) => <NavLink key={to} to={to} className={({ isActive }) => `flex min-h-14 flex-col items-center justify-center gap-1 rounded-xl text-[11px] font-medium ${isActive ? 'text-brand-700 dark:text-brand-500' : 'text-slate-500'} ${center ? '-mt-7' : ''}`}>
          {center ? <span className="grid h-14 w-14 place-items-center rounded-full bg-brand-700 text-white shadow-lg ring-4 ring-white dark:ring-slate-950"><Icon size={28}/></span> : <Icon size={22}/>}<span>{label}</span>
        </NavLink>)}
      </div>
    </nav>
    <PwaUpdatePrompt />
  </div>;
}

export function PageHeader({ title, description, action }: { title: string; description?: string; action?: React.ReactNode }) {
  return <header className="safe-top mb-5 flex items-start justify-between gap-3"><div><h1 className="text-2xl font-extrabold tracking-tight">{title}</h1>{description && <p className="mt-1 text-sm text-slate-500">{description}</p>}</div>{action}</header>;
}

export function SectionLink({ to, title, description, icon: Icon = BarChart3 }: { to: string; title: string; description: string; icon?: typeof BarChart3 }) {
  return <NavLink to={to} className="card flex items-center gap-4 transition active:scale-[.99]"><span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-700 dark:bg-brand-900/40 dark:text-brand-500"><Icon/></span><span className="min-w-0 flex-1"><span className="block font-semibold">{title}</span><span className="block text-sm text-slate-500">{description}</span></span><span aria-hidden>›</span></NavLink>;
}

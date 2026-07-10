/* eslint-disable react-refresh/only-export-components */
import { CheckCircle2, CircleAlert, X } from 'lucide-react';
import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';

interface ToastItem { id: number; message: string; type: 'success' | 'error'; }
interface ToastContextValue { showToast: (message: string, type?: ToastItem['type']) => void; }
const ToastContext = createContext<ToastContextValue | null>(null);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([]);
  const showToast = useCallback((message: string, type: ToastItem['type'] = 'success') => {
    const id = Date.now() + Math.random();
    setItems((current) => [...current, { id, message, type }]);
    window.setTimeout(() => setItems((current) => current.filter((item) => item.id !== id)), 3500);
  }, []);
  const value = useMemo(() => ({ showToast }), [showToast]);
  return <ToastContext.Provider value={value}>
    {children}
    <div className="fixed left-4 right-4 top-[max(1rem,env(safe-area-inset-top))] z-[100] mx-auto flex max-w-lg flex-col gap-2">
      {items.map((item) => <div key={item.id} className={`flex items-center gap-3 rounded-2xl p-3 text-white shadow-lg ${item.type === 'success' ? 'bg-emerald-600' : 'bg-red-600'}`}>
        {item.type === 'success' ? <CheckCircle2 size={20} /> : <CircleAlert size={20} />}
        <p className="flex-1 text-sm font-medium">{item.message}</p>
        <button type="button" aria-label="ปิด" onClick={() => setItems((current) => current.filter((toast) => toast.id !== item.id))}><X size={18} /></button>
      </div>)}
    </div>
  </ToastContext.Provider>;
}

export function useToast(): ToastContextValue {
  const context = useContext(ToastContext);
  if (!context) throw new Error('useToast must be used inside ToastProvider');
  return context;
}

import { Inbox } from 'lucide-react';
export function EmptyState({ title, description }: { title: string; description?: string }) { return <div className="card py-10 text-center"><Inbox className="mx-auto text-slate-400" size={40}/><p className="mt-3 font-semibold">{title}</p>{description && <p className="mt-1 text-sm text-slate-500">{description}</p>}</div>; }

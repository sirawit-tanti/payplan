import { Component, type ErrorInfo, type ReactNode } from 'react';
import { CircleAlert } from 'lucide-react';

interface State { hasError: boolean; message: string; }
export class ErrorBoundary extends Component<{ children: ReactNode }, State> {
  state: State = { hasError: false, message: '' };
  static getDerivedStateFromError(error: Error): State { return { hasError: true, message: error.message }; }
  componentDidCatch(error: Error, info: ErrorInfo): void { console.error(error, info); }
  render() {
    if (this.state.hasError) return <main className="grid min-h-dvh place-items-center p-6"><div className="card max-w-md text-center"><CircleAlert className="mx-auto mb-3 text-red-500" size={40}/><h1 className="text-xl font-bold">แอปเกิดข้อผิดพลาด</h1><p className="mt-2 text-sm text-slate-500">{this.state.message}</p><button type="button" className="btn-primary mt-4" onClick={() => location.reload()}>เปิดแอปใหม่</button></div></main>;
    return this.props.children;
  }
}

import { RefreshCw, X } from "lucide-react";
import { useRegisterSW } from "virtual:pwa-register/react";
export function PwaUpdatePrompt() {
  const {
    needRefresh: [needRefresh, setNeedRefresh],
    updateServiceWorker,
  } = useRegisterSW();
  if (!needRefresh) return null;
  return (
    <div className="fixed bottom-24 left-4 right-4 z-40 mx-auto max-w-lg rounded-2xl bg-slate-950 p-4 text-white shadow-xl">
      <div className="flex items-start gap-3">
        <RefreshCw className="mt-0.5 shrink-0" />
        <div className="flex-1">
          <p className="font-semibold">มี PayPlan เวอร์ชันใหม่</p>
          <p className="mt-1 text-sm text-slate-300">
            กดรีเฟรชเพื่อโหลดไฟล์แอปเวอร์ชันล่าสุด ข้อมูลในเครื่องจะไม่ถูกลบ
          </p>
        </div>
        <button
          type="button"
          aria-label="ปิด"
          onClick={() => setNeedRefresh(false)}
        >
          <X />
        </button>
      </div>
      <button
        type="button"
        className="mt-3 w-full rounded-xl bg-white px-4 py-2.5 font-semibold text-slate-950"
        onClick={() => void updateServiceWorker(true)}
      >
        รีเฟรชตอนนี้
      </button>
    </div>
  );
}

import { useSettings } from '../hooks/useSettings';
import { formatMoney } from '../utils/money';

export function MoneyText({ cents, className = '' }: { cents: number; className?: string }) {
  const settings = useSettings();
  return <span className={className}>{formatMoney(cents, settings.hideAmounts)}</span>;
}

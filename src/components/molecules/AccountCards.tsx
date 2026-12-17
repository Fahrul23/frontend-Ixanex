import { AccountInfo } from '../../hooks/useLive';
import { formatUSC, formatPct, uscToUsd } from '../../helpers/format';

interface Props {
  account: AccountInfo;
}

interface CardProps {
  label: string;
  value: string;
  valueClass?: string;
  sub?: string;
  sub2?: string;
}

function Card({ label, value, valueClass = 'text-slate-100', sub, sub2 }: CardProps) {
  return (
    <div className="bg-surface-card border border-surface-border rounded-xl p-5 flex flex-col gap-1.5 flex-1 min-w-0">
      <span className="text-[11px] font-medium text-slate-400 tracking-wider uppercase">{label}</span>
      <span className={`text-2xl font-bold tabular leading-none ${valueClass}`}>{value}</span>
      {sub  && <span className="text-xs text-slate-500">{sub}</span>}
      {sub2 && <span className="text-xs text-slate-400">{sub2}</span>}
    </div>
  );
}

export function AccountCards({ account }: Props) {
  const floating = account.equity - account.balance;
  const floatingPct = account.balance > 0 ? (floating / account.balance) * 100 : 0;
  const ddFromPeak = account.peak_balance > 0
    ? ((account.balance - account.peak_balance) / account.peak_balance) * 100
    : 0;

  return (
    <div className="flex gap-4 flex-wrap">
      <Card
        label="Balance"
        value={formatUSC(account.balance)}
        sub="USC"
        sub2={uscToUsd(account.balance)}
      />
      <Card
        label="Equity"
        value={formatUSC(account.equity)}
        valueClass={floating >= 0 ? 'text-emerald-400' : 'text-red-400'}
        sub="USC"
        sub2={`${formatUSC(floating, true)} floating`}
      />
      <Card
        label="Floating P/L"
        value={formatUSC(floating, true)}
        valueClass={floating >= 0 ? 'text-emerald-400' : 'text-red-400'}
        sub={`${formatPct(floatingPct, true)} dari balance`}
      />
      <Card
        label="Margin Level"
        value={`${account.margin_level.toFixed(1)}%`}
        sub={`Free Margin: ${formatUSC(account.free_margin)} USC`}
      />
      {account.peak_balance > 0 && (
        <Card
          label="DD dari Puncak"
          value={formatPct(ddFromPeak, true)}
          valueClass={ddFromPeak < -5 ? 'text-amber-400' : ddFromPeak < -10 ? 'text-red-400' : 'text-slate-100'}
          sub={`Balance: ${formatUSC(account.balance - account.peak_balance, true)} USC`}
          sub2={`Peak: ${formatUSC(account.peak_balance)}`}
        />
      )}
    </div>
  );
}

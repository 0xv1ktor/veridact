import { useCountdown } from '@/hooks/useCountdown';

export function CountdownTimer({ createdAt }: { createdAt: number | bigint | null }) {
  const { timeRemaining, isExpired, formattedTime } = useCountdown(createdAt);

  if (!createdAt) return null;

  return (
    <div className="flex items-center gap-3">
      <div className={`rounded-lg border px-4 py-2 font-mono text-2xl font-bold ${
        isExpired ? 'border-red-200 bg-red-50 text-red-700' :
        timeRemaining <= 10 ? 'animate-pulse border-amber-200 bg-amber-50 text-amber-700' :
        'border-slate-200 bg-slate-50 text-slate-950'
      }`}>
        {formattedTime}
      </div>
      {isExpired && (
        <span className="rounded-full border border-red-200 bg-red-50 px-3 py-1 text-sm font-semibold text-red-700">
          Time Expired
        </span>
      )}
    </div>
  );
}

import { LeaderboardMap } from '@/types/room';
import { shortenAddress } from '@/lib/utils';

export function Leaderboard({
  leaderboard,
  onRefresh
}: {
  leaderboard: LeaderboardMap;
  onRefresh: () => void;
}) {
  // Convert BigInt to number for sorting and display
  const entries = Object.entries(leaderboard)
    .map(([addr, xp]) => [addr, typeof xp === 'bigint' ? Number(xp) : xp] as [string, number])
    .sort(([, a], [, b]) => b - a);

  return (
    <div className="card">
      <div className="flex items-center justify-between mb-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            XP
          </p>
          <h3 className="text-xl font-semibold text-slate-950">Leaderboard</h3>
        </div>
        <button
          onClick={onRefresh}
          className="btn border border-slate-200 bg-slate-50 text-sm text-slate-700 hover:bg-slate-100"
        >
          Refresh
        </button>
      </div>

      {entries.length === 0 ? (
        <p className="rounded-lg border border-dashed border-slate-200 py-8 text-center text-sm text-slate-500">
          No players yet
        </p>
      ) : (
        <div className="space-y-2">
          {entries.map(([address, xp], index) => (
            <div
              key={address}
              className="flex items-center justify-between rounded-lg border border-slate-200 bg-slate-50 p-3"
            >
              <div className="flex items-center gap-3">
                <span className="w-8 text-sm font-semibold text-slate-400">
                  #{index + 1}
                </span>
                <span className="font-mono text-sm text-slate-700">
                  {shortenAddress(address)}
                </span>
              </div>
              <span className="rounded-full bg-indigo-50 px-3 py-1 text-sm font-semibold text-indigo-700">
                {xp} XP
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

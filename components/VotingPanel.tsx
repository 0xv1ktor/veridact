import { VoteMap } from '@/types/room';

interface VotingPanelProps {
  votes: VoteMap;
  isExpired: boolean;
  isResolved: boolean;
  walletAddress: string | null;
  onVote: (vote: "yes" | "no") => void;
  onResolve: () => void;
}

export function VotingPanel({
  votes,
  isExpired,
  isResolved,
  walletAddress,
  onVote,
  onResolve
}: VotingPanelProps) {
  const yesCount = Object.values(votes).filter(v => v === "yes").length;
  const noCount = Object.values(votes).filter(v => v === "no").length;
  const totalVotes = yesCount + noCount;

  // Check if user has already voted (case-insensitive address comparison)
  const userVote = walletAddress
    ? Object.entries(votes).find(
        ([addr]) => addr.toLowerCase() === walletAddress.toLowerCase()
      )?.[1]
    : undefined;
  const hasVoted = userVote !== undefined;

  const votingDisabled = isExpired || isResolved || hasVoted;

  return (
    <div className="card space-y-5">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
          Cast vote
        </p>
        <h3 className="mt-1 text-xl font-semibold text-slate-950">
          Choose a side
        </h3>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <button
          onClick={() => onVote("yes")}
          disabled={votingDisabled}
          className="btn-success min-h-16 text-lg"
        >
          YES
        </button>
        <button
          onClick={() => onVote("no")}
          disabled={votingDisabled}
          className="btn min-h-16 bg-red-600 text-lg text-white hover:bg-red-700"
        >
          NO
        </button>
      </div>

      {isResolved && totalVotes > 0 && (
        <div className="grid grid-cols-3 gap-2 text-sm">
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
            <span className="block text-xs uppercase tracking-wide text-slate-500">Yes</span>
            <span className="font-semibold text-emerald-700">{yesCount}</span>
          </div>
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
            <span className="block text-xs uppercase tracking-wide text-slate-500">No</span>
            <span className="font-semibold text-red-700">{noCount}</span>
          </div>
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
            <span className="block text-xs uppercase tracking-wide text-slate-500">Total</span>
            <span className="font-semibold text-slate-950">{totalVotes}</span>
          </div>
        </div>
      )}

      {isExpired && !isResolved && (
        <button
          onClick={onResolve}
          className="btn-primary w-full py-3 text-lg"
        >
          Resolve with AI Consensus
        </button>
      )}

      {hasVoted && !isResolved && (
        <p className="rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-center text-sm text-emerald-700">
          You voted <span className="font-semibold uppercase">{userVote}</span>
        </p>
      )}

      {votingDisabled && !isResolved && !hasVoted && (
        <p className="rounded-lg border border-slate-200 bg-slate-50 p-3 text-center text-sm text-slate-500">
          Voting is closed. Waiting for resolution...
        </p>
      )}
    </div>
  );
}

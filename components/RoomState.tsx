import { Room } from '@/types/room';
import { CountdownTimer } from './CountdownTimer';

export function RoomState({ room }: { room: Room | null }) {
  if (!room) {
    return (
      <div className="card">
        <p className="text-center text-slate-500">No room loaded.</p>
      </div>
    );
  }

  return (
    <div className="card space-y-5">
      <div>
        <h4 className="label">Prompt</h4>
        <p className="text-2xl font-semibold leading-snug text-slate-950">{room.prompt}</p>
      </div>

      {!room.resolved && (
        <div>
          <h4 className="label">Time Remaining</h4>
          <CountdownTimer createdAt={room.created_at} />
        </div>
      )}

      <div className="grid gap-3 border-t border-slate-200 pt-4 sm:grid-cols-2">
        <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
          <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">Status</span>
          <div className={`mt-1 font-semibold ${
            room.resolved ? 'text-indigo-700' : 'text-emerald-700'
          }`}>
            {room.resolved ? 'Resolved' : 'Active'}
          </div>
        </div>

        {room.resolved && (
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
            <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">Outcome</span>
            <div className="mt-1 font-semibold uppercase text-indigo-700">
              {room.final_outcome || '—'}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

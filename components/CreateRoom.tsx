import { useState } from 'react';

interface CreateRoomProps {
  onCreateRoom: (roomId: string, prompt: string) => void;
}

export function CreateRoom({ onCreateRoom }: CreateRoomProps) {
  const [roomId, setRoomId] = useState("");
  const [prompt, setPrompt] = useState("");

  const handleCreate = () => {
    onCreateRoom(roomId, prompt);
    // Room ID will be set by parent after successful creation
  };

  return (
    <div className="card space-y-5">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wide text-indigo-600">
          New verdict
        </p>
        <h3 className="mt-1 text-xl font-semibold text-slate-950">Create Room</h3>
      </div>

      <div>
        <label className="label">
          Room ID
        </label>
        <input
          value={roomId}
          onChange={(e) => setRoomId(e.target.value)}
          className="field"
          placeholder="e.g., game-123"
        />
      </div>

      <div>
        <label className="label">
          Prompt (Subjective Question)
        </label>
        <textarea
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          rows={4}
          className="field resize-none"
          placeholder="e.g., Was this performance overrated?"
        />
      </div>

      <button
        onClick={handleCreate}
        className="btn-primary w-full py-3"
      >
        Create Room
      </button>
    </div>
  );
}

"use client";

import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { genlayerWrite, genlayerRead } from "@/lib/genlayer";
import { mapToUserFriendlyError, UserFriendlyError } from "@/lib/errors";
import { LeaderboardMap } from "@/types/room";
import { useWallet } from "@/context/WalletContext";
import { useRoom } from "@/hooks/useRoom";
import { useCountdown } from "@/hooks/useCountdown";
import { ConnectWalletButton } from "@/components/ConnectWalletButton";
import { RoomState } from "@/components/RoomState";
import { VotingPanel } from "@/components/VotingPanel";
import { Leaderboard } from "@/components/Leaderboard";
import { ErrorDisplay } from "@/components/ErrorDisplay";
import { ShareLink } from "@/components/ShareLink";

const CONTRACT_ADDRESS = "0x32cF753722140d4C23Ee139df1b9F2BDAc2e042b";

export default function RoomPage() {
  const params = useParams();
  const roomId = params.roomId as string;

  const { address } = useWallet();
  const [status, setStatus] = useState<string | null>(null);
  const [error, setError] = useState<UserFriendlyError | null>(null);
  const [leaderboard, setLeaderboard] = useState<LeaderboardMap>({});
  const [roomNotFound, setRoomNotFound] = useState(false);

  const { room, votes, loadRoom, isLoading: roomLoading } = useRoom(CONTRACT_ADDRESS, roomId);
  const { isExpired } = useCountdown(room?.created_at || null);

  // Check if room exists after initial load
  useEffect(() => {
    if (!roomLoading && !room) {
      setRoomNotFound(true);
    } else if (room) {
      setRoomNotFound(false);
    }
  }, [room, roomLoading]);

  // Load leaderboard on mount
  useEffect(() => {
    loadLeaderboard().catch((e) => {
      console.warn("Initial leaderboard load failed:", e);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function handleError(source: string, err: any) {
    const friendlyError = mapToUserFriendlyError(source, err);
    setError(friendlyError);
    console.error(`[${source}]`, err);
  }

  async function submitVote(vote: "yes" | "no") {
    setError(null);

    if (!address) {
      setError({
        title: "Wallet Required",
        message: "Connect a wallet before voting.",
        action: "Click Connect Wallet and choose a detected wallet.",
      });
      return;
    }

    if (!room) {
      setError({
        title: "No Room Loaded",
        message: "Please wait for the room to load.",
      });
      return;
    }

    try {
      setStatus(`Submitting "${vote.toUpperCase()}" vote... Please sign the transaction.`);
      await genlayerWrite(CONTRACT_ADDRESS, "submit_vote", [roomId, vote]);

      setStatus("Vote submitted! Waiting for confirmation...");

      // Wait a bit for the transaction to be processed
      await new Promise(resolve => setTimeout(resolve, 3000));

      setStatus("Refreshing room state...");
      await loadRoom();
      await loadLeaderboard();
      setStatus(null);
    } catch (e) {
      handleError("submitVote", e);
      setStatus(null);
    }
  }

  async function resolveRoom() {
    setError(null);

    if (!address) {
      setError({
        title: "Wallet Required",
        message: "Connect a wallet before resolving a room.",
        action: "Click Connect Wallet and choose a detected wallet.",
      });
      return;
    }

    if (!room) {
      setError({
        title: "No Room Loaded",
        message: "Please wait for the room to load.",
      });
      return;
    }

    try {
      setStatus("Resolving room via AI consensus... Please sign the transaction.");
      await genlayerWrite(CONTRACT_ADDRESS, "resolve_room", [roomId]);

      setStatus("Resolution submitted! Waiting for AI consensus...");

      // Resolution takes longer (AI + consensus), wait a bit more
      await new Promise(resolve => setTimeout(resolve, 5000));

      setStatus("Refreshing room state...");
      await loadRoom();
      await loadLeaderboard();
      setStatus(null);
    } catch (e) {
      handleError("resolveRoom", e);
      setStatus(null);
    }
  }

  async function loadLeaderboard() {
    try {
      const lb = await genlayerRead(CONTRACT_ADDRESS, "get_leaderboard", []);
      const lbObj = lb instanceof Map ? Object.fromEntries(lb) : lb;
      setLeaderboard(lbObj || {});
    } catch (e) {
      console.warn("Leaderboard load failed:", e);
      setLeaderboard({});
    }
  }

  // Room not found state
  if (roomNotFound) {
    return (
      <main className="min-h-screen bg-slate-50 px-4 py-6 text-slate-900 sm:px-6">
        <div className="mx-auto max-w-4xl space-y-6">
          <header className="border-b border-slate-200 pb-6">
            <h1 className="text-4xl font-semibold tracking-tight text-slate-950">Veridact</h1>
          </header>

          <div className="card">
            <h3 className="mb-2 text-lg font-semibold text-amber-700">
              Room Not Found
            </h3>
            <p className="mb-4 text-slate-600">
              The room &quot;{roomId}&quot; doesn&apos;t exist or hasn&apos;t been created yet.
            </p>
            <Link
              href="/"
              className="btn-primary inline-block"
            >
              Go to Home
            </Link>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-6 text-slate-900 sm:px-6">
      <div className="mx-auto max-w-6xl space-y-6">
        <header className="flex flex-col gap-4 border-b border-slate-200 pb-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <Link href="/" className="mb-3 inline-flex text-sm text-slate-500 hover:text-slate-950">
              Back to Home
            </Link>
            <h1 className="text-4xl font-semibold tracking-tight text-slate-950">
              Veridact
            </h1>
            <p className="mt-3 max-w-2xl text-slate-600">
              Room <span className="font-mono text-slate-900">{roomId}</span>
            </p>
          </div>
          <div className="w-full lg:w-[360px]">
            <ConnectWalletButton />
          </div>
        </header>

        {status && (
          <div className="rounded-lg border border-indigo-200 bg-indigo-50 p-4 text-sm text-indigo-800">
            {status}
          </div>
        )}

        {error && (
          <ErrorDisplay error={error} onDismiss={() => setError(null)} />
        )}

        <section className="grid gap-6 lg:grid-cols-[minmax(0,1.35fr)_minmax(320px,0.65fr)]">
          <div className="space-y-6">
            <ShareLink roomId={roomId} />

            {roomLoading && !room && (
              <div className="card">
                <p className="text-slate-600">Loading room...</p>
              </div>
            )}

            {room && (
              <>
                <RoomState room={room} />
                <VotingPanel
                  votes={votes}
                  isExpired={isExpired}
                  isResolved={room.resolved}
                  walletAddress={address}
                  onVote={submitVote}
                  onResolve={resolveRoom}
                />
              </>
            )}
          </div>

          <Leaderboard
            leaderboard={leaderboard}
            onRefresh={loadLeaderboard}
          />
        </section>
      </div>
    </main>
  );
}

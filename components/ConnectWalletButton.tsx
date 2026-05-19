"use client";

import { useState } from "react";
import { WalletModal } from "@/components/WalletModal";
import { mapToUserFriendlyError, type UserFriendlyError } from "@/lib/errors";
import { shortenAddress } from "@/lib/utils";
import { useWallet } from "@/context/WalletContext";
import { ErrorDisplay } from "@/components/ErrorDisplay";
import type { EIP6963ProviderDetail } from "@/lib/eip6963";

export function ConnectWalletButton() {
  const { address, wallets, connect, disconnect, refreshWallets } = useWallet();
  const [isOpen, setIsOpen] = useState(false);
  const [error, setError] = useState<UserFriendlyError | null>(null);

  async function openModal() {
    setError(null);
    refreshWallets();
    setIsOpen(true);
  }

  async function handleSelectWallet(wallet: EIP6963ProviderDetail) {
    setError(null);
    try {
      await connect(wallet);
      setIsOpen(false);
    } catch (e) {
      setError(mapToUserFriendlyError("connectWallet", e));
    }
  }

  return (
    <>
      <div className="rounded-lg border border-slate-200 bg-white p-4 text-slate-900 shadow-sm">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-medium text-slate-950">Wallet</p>
            <p className="text-xs text-slate-500">
              StudioNet access
            </p>
          </div>

          {address ? (
            <div className="relative">
              <button
                type="button"
                onClick={disconnect}
                className="group min-w-32 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2 font-mono text-sm text-emerald-700 transition hover:border-red-200 hover:bg-red-50 hover:text-red-700"
              >
                <span className="group-hover:hidden">{shortenAddress(address)}</span>
                <span className="hidden group-hover:inline">Disconnect</span>
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={openModal}
              className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-700"
            >
              Connect Wallet
            </button>
          )}
        </div>

        {error && (
          <div className="mt-4">
            <ErrorDisplay error={error} onDismiss={() => setError(null)} />
          </div>
        )}
      </div>

      {isOpen && (
        <WalletModal
          wallets={wallets}
          onClose={() => setIsOpen(false)}
          onSelectWallet={handleSelectWallet}
        />
      )}
    </>
  );
}

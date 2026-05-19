"use client";

import { POPULAR_WALLETS, type EIP6963ProviderDetail } from "@/lib/eip6963";

interface WalletModalProps {
  wallets: EIP6963ProviderDetail[];
  onClose: () => void;
  onSelectWallet: (wallet: EIP6963ProviderDetail) => void;
}

export function WalletModal({ wallets, onClose, onSelectWallet }: WalletModalProps) {
  const detectedRdns = new Set(wallets.map((wallet) => wallet.info.rdns).filter(Boolean));
  const installSuggestions = POPULAR_WALLETS.filter(
    (wallet) => !detectedRdns.has(wallet.rdns)
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 px-4 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-lg border border-slate-200 bg-white text-slate-900 shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <div>
            <h2 className="text-lg font-semibold">Connect Wallet</h2>
            <p className="text-sm text-slate-500">Choose a wallet to continue.</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-full text-slate-400 transition hover:bg-slate-100 hover:text-slate-900"
            aria-label="Close wallet modal"
          >
            x
          </button>
        </div>

        <div className="space-y-5 p-5">
          <section>
            <div className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
              Detected Wallets
            </div>

            {wallets.length > 0 ? (
              <div className="space-y-2">
                {wallets.map((wallet) => (
                  <button
                    key={wallet.info.uuid}
                    type="button"
                    onClick={() => onSelectWallet(wallet)}
                    className="flex w-full items-center gap-3 rounded-lg border border-slate-200 bg-slate-50 px-3 py-3 text-left transition hover:border-indigo-300 hover:bg-indigo-50"
                  >
                    <WalletIcon icon={wallet.info.icon} name={wallet.info.name} />
                    <span className="min-w-0 flex-1 truncate font-medium">
                      {wallet.info.name}
                    </span>
                    <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-xs text-emerald-700">
                      Detected
                    </span>
                  </button>
                ))}
              </div>
            ) : (
              <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 text-sm text-slate-600">
                <p>No injected wallets were detected.</p>
                <a
                  href="https://metamask.io/download/"
                  target="_blank"
                  rel="noreferrer"
                  className="mt-3 inline-flex text-indigo-600 hover:text-indigo-800"
                >
                  Install MetaMask
                </a>
              </div>
            )}
          </section>

          {installSuggestions.length > 0 && (
            <section>
              <div className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
                Popular Wallets
              </div>
              <div className="space-y-2">
                {installSuggestions.map((wallet) => (
                  <a
                    key={wallet.rdns}
                    href={wallet.url}
                    target="_blank"
                    rel="noreferrer"
                    className="flex w-full items-center gap-3 rounded-lg border border-slate-200 px-3 py-3 text-left text-slate-700 transition hover:border-slate-300 hover:bg-slate-50 hover:text-slate-950"
                  >
                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-slate-200 text-xs font-semibold text-slate-700">
                      {wallet.name.slice(0, 1)}
                    </span>
                    <span className="min-w-0 flex-1 truncate font-medium">
                      {wallet.name}
                    </span>
                    <span className="text-xs text-slate-500">Install</span>
                  </a>
                ))}
              </div>
            </section>
          )}
        </div>
      </div>
    </div>
  );
}

function WalletIcon({ icon, name }: { icon: string; name: string }) {
  if (!icon) {
    return (
      <span className="flex h-6 w-6 items-center justify-center rounded-full bg-slate-200 text-xs font-semibold text-slate-700">
        {name.slice(0, 1)}
      </span>
    );
  }

  return (
    <img
      src={icon}
      alt=""
      className="h-6 w-6 rounded-full"
    />
  );
}

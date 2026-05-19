"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { setActiveWalletProvider } from "@/lib/genlayer";
import {
  getDiscoveredWallets,
  initEIP6963Discovery,
  type EIP1193Provider,
  type EIP6963ProviderDetail,
} from "@/lib/eip6963";

interface WalletContextValue {
  provider: EIP1193Provider | null;
  address: string | null;
  chainId: string | null;
  walletName: string | null;
  wallets: EIP6963ProviderDetail[];
  connect: (wallet: EIP6963ProviderDetail) => Promise<void>;
  disconnect: () => void;
  refreshWallets: () => void;
}

const WalletContext = createContext<WalletContextValue | null>(null);

export function WalletProvider({ children }: { children: ReactNode }) {
  const [provider, setProvider] = useState<EIP1193Provider | null>(null);
  const [address, setAddress] = useState<string | null>(null);
  const [chainId, setChainId] = useState<string | null>(null);
  const [walletName, setWalletName] = useState<string | null>(null);
  const [wallets, setWallets] = useState<EIP6963ProviderDetail[]>([]);

  const refreshWallets = useCallback(() => {
    setWallets(getDiscoveredWallets());
    if (typeof window !== "undefined") {
      window.dispatchEvent(new Event("eip6963:requestProvider"));
    }
  }, []);

  useEffect(() => {
    const cleanup = initEIP6963Discovery(setWallets);
    const timer = window.setTimeout(refreshWallets, 500);

    return () => {
      window.clearTimeout(timer);
      cleanup();
    };
  }, [refreshWallets]);

  const disconnect = useCallback(() => {
    setProvider(null);
    setAddress(null);
    setChainId(null);
    setWalletName(null);
  }, []);

  const connect = useCallback(async (wallet: EIP6963ProviderDetail) => {
    const accounts = await wallet.provider.request({ method: "eth_requestAccounts" });
    const selectedAddress = accounts?.[0];

    if (!selectedAddress) {
      throw new Error("Wallet must have at least one account");
    }

    const selectedChainId = await wallet.provider.request({ method: "eth_chainId" });

    setActiveWalletProvider(wallet.provider);
    setProvider(wallet.provider);
    setAddress(selectedAddress);
    setChainId(selectedChainId);
    setWalletName(wallet.info.name);
  }, []);

  useEffect(() => {
    if (!provider?.on) return;

    const handleAccountsChanged = (accounts: string[]) => {
      if (!accounts?.[0]) {
        disconnect();
        return;
      }
      setAddress(accounts[0]);
    };

    const handleChainChanged = (nextChainId: string) => {
      setChainId(nextChainId);
    };

    provider.on("accountsChanged", handleAccountsChanged);
    provider.on("chainChanged", handleChainChanged);

    return () => {
      provider.removeListener?.("accountsChanged", handleAccountsChanged);
      provider.removeListener?.("chainChanged", handleChainChanged);
    };
  }, [disconnect, provider]);

  const value = useMemo(
    () => ({
      provider,
      address,
      chainId,
      walletName,
      wallets,
      connect,
      disconnect,
      refreshWallets,
    }),
    [address, chainId, connect, disconnect, provider, refreshWallets, walletName, wallets]
  );

  return <WalletContext.Provider value={value}>{children}</WalletContext.Provider>;
}

export function useWallet() {
  const context = useContext(WalletContext);
  if (!context) {
    throw new Error("useWallet must be used within WalletProvider");
  }
  return context;
}

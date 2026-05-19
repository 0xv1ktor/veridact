export interface EIP6963ProviderInfo {
  uuid: string;
  name: string;
  icon: string;
  rdns?: string;
}

export interface EIP1193Provider {
  request: (args: {
    method: string;
    params?: any[] | object;
  }) => Promise<any>;
  on?: (event: string, handler: (...args: any[]) => void) => void;
  removeListener?: (event: string, handler: (...args: any[]) => void) => void;
}

export interface EIP6963ProviderDetail {
  info: EIP6963ProviderInfo;
  provider: EIP1193Provider;
}

const discoveredProviders = new Map<string, EIP6963ProviderDetail>();

export const POPULAR_WALLETS = [
  {
    name: "MetaMask",
    rdns: "io.metamask",
    url: "https://metamask.io/download/",
  },
  {
    name: "Coinbase Wallet",
    rdns: "com.coinbase.wallet",
    url: "https://www.coinbase.com/wallet/downloads",
  },
  {
    name: "Rabby",
    rdns: "io.rabby",
    url: "https://rabby.io/",
  },
] as const;

export function getDiscoveredWallets() {
  return Array.from(discoveredProviders.values()).sort((a, b) =>
    a.info.name.localeCompare(b.info.name)
  );
}

export function initEIP6963Discovery(onUpdate?: (wallets: EIP6963ProviderDetail[]) => void) {
  if (typeof window === "undefined") {
    return () => {};
  }

  const notify = () => onUpdate?.(getDiscoveredWallets());

  const announceProvider = (event: Event) => {
    const detail = (event as CustomEvent<EIP6963ProviderDetail>).detail;
    if (!detail?.info?.uuid || !detail.provider) return;

    discoveredProviders.set(detail.info.uuid, detail);
    notify();
  };

  window.addEventListener("eip6963:announceProvider", announceProvider);
  window.dispatchEvent(new Event("eip6963:requestProvider"));

  if (window.ethereum && !discoveredProviders.has("legacy-window-ethereum")) {
    discoveredProviders.set("legacy-window-ethereum", {
      info: {
        uuid: "legacy-window-ethereum",
        name: "Browser Wallet",
        icon: "",
        rdns: "legacy.window.ethereum",
      },
      provider: window.ethereum,
    });
    notify();
  }

  return () => {
    window.removeEventListener("eip6963:announceProvider", announceProvider);
  };
}

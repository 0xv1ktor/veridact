export {};

import type { EIP1193Provider, EIP6963ProviderDetail } from "@/lib/eip6963";

declare global {
  interface Window {
    ethereum?: EIP1193Provider;
    addEventListener(
      type: "eip6963:announceProvider",
      listener: (event: CustomEvent<EIP6963ProviderDetail>) => void
    ): void;
    removeEventListener(
      type: "eip6963:announceProvider",
      listener: (event: CustomEvent<EIP6963ProviderDetail>) => void
    ): void;
  }
}

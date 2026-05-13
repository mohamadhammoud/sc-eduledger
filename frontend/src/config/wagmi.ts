import { WagmiAdapter } from "@reown/appkit-adapter-wagmi";
import { cookieStorage, createStorage } from "wagmi";
import type { AppKitNetwork } from "@reown/appkit/networks";
import { celoSepolia } from "viem/chains";

export const projectId = process.env.NEXT_PUBLIC_REOWN_PROJECT_ID;

if (!projectId) {
    throw new Error(
        "Missing NEXT_PUBLIC_REOWN_PROJECT_ID. Get one free at https://cloud.reown.com and add it to .env.local."
    );
}

/**
 * Single-network setup. AppKitNetwork is the Reown wrapper around viem's chain
 * type — celoSepolia is structurally compatible.
 */
export const networks: [AppKitNetwork, ...AppKitNetwork[]] = [celoSepolia as AppKitNetwork];

export const wagmiAdapter = new WagmiAdapter({
    networks,
    projectId,
    ssr: true,
    storage: createStorage({ storage: cookieStorage }),
});

export const wagmiConfig = wagmiAdapter.wagmiConfig;

import { createAppKit } from "@reown/appkit";
import { networks, projectId, wagmiAdapter } from "./wagmi";

/**
 * Reown AppKit instance. Created once at module load on the client; we cache
 * it so React Strict Mode's double-effect doesn't double-initialize.
 */
export const appKit = createAppKit({
    adapters: [wagmiAdapter],
    projectId: projectId!,
    networks,
    metadata: {
        name: "EduLedger",
        description: "Mint, sell, and earn royalties on academic materials.",
        url: typeof window !== "undefined" ? window.location.origin : "https://eduledger.app",
        icons: ["/favicon.ico"],
    },
    themeMode: "dark",
    features: {
        analytics: false,
        email: false,
        socials: false,
    },
    themeVariables: {
        "--w3m-accent": "#22c55e", // celo-ish green
    },
});

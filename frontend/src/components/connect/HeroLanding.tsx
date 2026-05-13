"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAccount } from "wagmi";
import { motion } from "framer-motion";
import { ArrowRight, Sparkles, Shield, Coins } from "lucide-react";

import { ConnectButton } from "./ConnectButton";
import { useMarketplaceStats } from "@/hooks/useMarketplaceStats";
import { eduLedgerAddress } from "@/contracts/addresses";
import { explorerAddressUrl } from "@/config/chain";
import { formatCelo, shortAddress } from "@/lib/format";
import { Skeleton } from "@/components/ui/skeleton";

export function HeroLanding() {
    const router = useRouter();
    const { isConnected } = useAccount();
    const { data: stats, isLoading } = useMarketplaceStats();

    // Auto-forward into the marketplace once a wallet connects.
    useEffect(() => {
        if (isConnected) router.push("/marketplace");
    }, [isConnected, router]);

    return (
        <main className="hero-gradient flex min-h-screen flex-col">
            <header className="flex items-center justify-between p-6">
                <div className="flex items-center gap-2">
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/20 text-primary">
                        <Sparkles className="h-4 w-4" />
                    </div>
                    <span className="font-semibold tracking-tight">EduLedger</span>
                </div>
                <a
                    href={explorerAddressUrl(eduLedgerAddress)}
                    target="_blank"
                    rel="noreferrer"
                    className="text-xs text-muted hover:text-foreground"
                >
                    Contract: {shortAddress(eduLedgerAddress)} ↗
                </a>
            </header>

            <section className="flex flex-1 items-center justify-center px-6">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6 }}
                    className="mx-auto max-w-3xl text-center"
                >
                    <span className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
                        <Shield className="h-3 w-3" />
                        Live on Celo Sepolia
                    </span>

                    <h1 className="mt-6 text-balance text-5xl font-semibold tracking-tight sm:text-6xl">
                        Academic NFTs that{" "}
                        <span className="bg-gradient-to-r from-primary to-emerald-300 bg-clip-text text-transparent">
                            keep paying
                        </span>{" "}
                        their creators.
                    </h1>

                    <p className="mt-6 text-pretty text-lg text-muted">
                        Mint your study material as an ERC-721, list it for sale, and collect a
                        5% royalty on every resale. Non-custodial. On-chain. Yours forever.
                    </p>

                    <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
                        <ConnectButton size="md" />
                        <span className="text-sm text-muted">
                            Connect a wallet to enter the marketplace
                            <ArrowRight className="ml-1 inline h-3 w-3" />
                        </span>
                    </div>

                    <div className="mx-auto mt-16 grid max-w-2xl grid-cols-3 gap-4">
                        <StatCard
                            icon={<Sparkles className="h-4 w-4" />}
                            label="Materials minted"
                            value={isLoading ? null : stats?.totalMinted ?? 0}
                        />
                        <StatCard
                            icon={<Coins className="h-4 w-4" />}
                            label="Total sales"
                            value={isLoading ? null : stats?.totalSales ?? 0}
                        />
                        <StatCard
                            icon={<Coins className="h-4 w-4" />}
                            label="Volume (S-CELO)"
                            value={
                                isLoading
                                    ? null
                                    : stats
                                      ? formatCelo(stats.totalVolumeWei)
                                      : "0"
                            }
                        />
                    </div>
                </motion.div>
            </section>

            <footer className="p-6 text-center text-xs text-muted">
                Built with Foundry, Reown AppKit, wagmi & viem · MIT
            </footer>
        </main>
    );
}

function StatCard({
    icon,
    label,
    value,
}: {
    icon: React.ReactNode;
    label: string;
    value: string | number | null;
}) {
    return (
        <div className="rounded-xl border border-border bg-surface/60 px-4 py-3 backdrop-blur">
            <div className="mb-1 flex items-center justify-center gap-1.5 text-xs text-muted">
                <span className="text-primary">{icon}</span>
                {label}
            </div>
            {value === null ? (
                <Skeleton className="mx-auto h-7 w-14" />
            ) : (
                <div className="text-2xl font-semibold tracking-tight">{value}</div>
            )}
        </div>
    );
}

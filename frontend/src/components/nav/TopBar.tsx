"use client";

import Link from "next/link";
import { Sparkles } from "lucide-react";
import { ConnectButton } from "@/components/connect/ConnectButton";

export function TopBar() {
    return (
        <header className="border-b border-border bg-surface/80 backdrop-blur">
            <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-3">
                <Link href="/marketplace" className="flex items-center gap-2">
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/20 text-primary">
                        <Sparkles className="h-4 w-4" />
                    </div>
                    <span className="font-semibold tracking-tight">EduLedger</span>
                </Link>
                <ConnectButton size="sm" />
            </div>
        </header>
    );
}

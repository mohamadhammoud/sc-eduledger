"use client";

import { AlertTriangle } from "lucide-react";
import { useChainGuard } from "@/hooks/useChainGuard";
import { Button } from "@/components/ui/button";
import { targetChain } from "@/config/chain";

export function ChainGuard() {
    const { isWrongChain, switchToTarget, isSwitching } = useChainGuard();

    if (!isWrongChain) return null;

    return (
        <div className="border-b border-warning/40 bg-warning/10">
            <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-6 py-2 text-sm">
                <div className="flex items-center gap-2 text-warning">
                    <AlertTriangle className="h-4 w-4" />
                    Wrong network — switch to <strong>{targetChain.name}</strong> to interact.
                </div>
                <Button size="sm" variant="secondary" onClick={switchToTarget} disabled={isSwitching}>
                    {isSwitching ? "Switching…" : `Switch to ${targetChain.name}`}
                </Button>
            </div>
        </div>
    );
}

"use client";

import { useEffect, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { useAccount } from "wagmi";

export function WalletGuard({ children }: { children: ReactNode }) {
    const { isConnected, isConnecting, isReconnecting } = useAccount();
    const router = useRouter();

    useEffect(() => {
        if (!isConnected && !isConnecting && !isReconnecting) {
            router.replace("/");
        }
    }, [isConnected, isConnecting, isReconnecting, router]);

    if (!isConnected) {
        return (
            <div className="flex min-h-screen items-center justify-center text-sm text-muted">
                Redirecting to connect…
            </div>
        );
    }

    return <>{children}</>;
}

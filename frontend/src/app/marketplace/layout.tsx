import type { ReactNode } from "react";
import { WalletGuard } from "@/components/guards/WalletGuard";
import { ChainGuard } from "@/components/guards/ChainGuard";
import { TopBar } from "@/components/nav/TopBar";

export default function MarketplaceLayout({ children }: { children: ReactNode }) {
    return (
        <WalletGuard>
            <div className="flex min-h-screen flex-col">
                <TopBar />
                <ChainGuard />
                <main className="mx-auto w-full max-w-6xl flex-1 px-6 py-8">{children}</main>
            </div>
        </WalletGuard>
    );
}

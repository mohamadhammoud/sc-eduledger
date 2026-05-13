"use client";

import { useMemo, useState } from "react";
import { useAccount } from "wagmi";
import * as Tabs from "@radix-ui/react-tabs";
import { Sparkles, Library, Loader2 } from "lucide-react";

import { useEduLedgerListings } from "@/hooks/useEduLedgerListings";
import { MaterialCard } from "@/components/marketplace/MaterialCard";
import { MintDialog } from "@/components/marketplace/MintDialog";
import { Skeleton } from "@/components/ui/skeleton";

type Tab = "browse" | "library";

export default function MarketplacePage() {
    const [tab, setTab] = useState<Tab>("browse");
    const { address } = useAccount();
    const { data: listings, isLoading, isError, refetch, isFetching } = useEduLedgerListings();

    const browseList = useMemo(
        () => (listings ?? []).filter((l) => l.active),
        [listings]
    );
    const libraryList = useMemo(
        () =>
            (listings ?? []).filter(
                (l) => address && l.owner.toLowerCase() === address.toLowerCase()
            ),
        [listings, address]
    );

    const visible = tab === "browse" ? browseList : libraryList;

    return (
        <div className="flex flex-col gap-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h1 className="text-2xl font-semibold tracking-tight">Marketplace</h1>
                    <p className="text-sm text-muted">
                        Browse academic materials minted by the community, or sell your own.
                    </p>
                </div>
                <div className="flex items-center gap-2">
                    {isFetching && !isLoading && (
                        <span className="flex items-center gap-1 text-xs text-muted">
                            <Loader2 className="h-3 w-3 animate-spin" />
                            refreshing
                        </span>
                    )}
                    <MintDialog />
                </div>
            </div>

            <Tabs.Root value={tab} onValueChange={(v) => setTab(v as Tab)}>
                <Tabs.List className="inline-flex gap-1 rounded-lg border border-border bg-surface p-1">
                    <TabTrigger value="browse" icon={<Sparkles className="h-3.5 w-3.5" />}>
                        Browse · {browseList.length}
                    </TabTrigger>
                    <TabTrigger value="library" icon={<Library className="h-3.5 w-3.5" />}>
                        My Library · {libraryList.length}
                    </TabTrigger>
                </Tabs.List>

                <Tabs.Content value={tab} className="mt-6">
                    {isLoading ? (
                        <GridSkeleton />
                    ) : isError ? (
                        <ErrorState onRetry={() => refetch()} />
                    ) : visible.length === 0 ? (
                        <EmptyState tab={tab} />
                    ) : (
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                            {visible.map((listing) => (
                                <MaterialCard
                                    key={listing.tokenId.toString()}
                                    listing={listing}
                                />
                            ))}
                        </div>
                    )}
                </Tabs.Content>
            </Tabs.Root>
        </div>
    );
}

function TabTrigger({
    value,
    children,
    icon,
}: {
    value: string;
    children: React.ReactNode;
    icon?: React.ReactNode;
}) {
    return (
        <Tabs.Trigger
            value={value}
            className="flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm text-muted transition-colors data-[state=active]:bg-primary/15 data-[state=active]:text-primary"
        >
            {icon}
            {children}
        </Tabs.Trigger>
    );
}

function GridSkeleton() {
    return (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
                <Skeleton key={i} className="h-80 w-full" />
            ))}
        </div>
    );
}

function ErrorState({ onRetry }: { onRetry: () => void }) {
    return (
        <div className="flex flex-col items-center gap-3 rounded-lg border border-border bg-surface p-10 text-center">
            <div className="text-sm text-muted">Could not load listings.</div>
            <button
                onClick={onRetry}
                className="rounded-md border border-border px-3 py-1.5 text-sm hover:border-primary"
            >
                Retry
            </button>
        </div>
    );
}

function EmptyState({ tab }: { tab: Tab }) {
    return (
        <div className="rounded-lg border border-dashed border-border bg-surface/50 p-12 text-center">
            <div className="mb-2 text-base font-medium">
                {tab === "browse" ? "No active listings yet" : "Your library is empty"}
            </div>
            <p className="text-sm text-muted">
                {tab === "browse"
                    ? "Be the first to mint a material — every sale earns the creator a permanent royalty."
                    : "Materials you mint or buy will show up here."}
            </p>
        </div>
    );
}

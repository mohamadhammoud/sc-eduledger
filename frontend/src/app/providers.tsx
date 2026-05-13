"use client";

import { ReactNode, useState } from "react";
import { WagmiProvider, type Config } from "wagmi";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ThemeProvider } from "next-themes";
import { Toaster } from "react-hot-toast";

import { wagmiConfig } from "@/config/wagmi";
// Side-effect import — initializes the AppKit singleton on the client.
import "@/config/appkit";

export function Providers({ children }: { children: ReactNode }) {
    // Per-component QueryClient so SSR doesn't share cache across requests.
    const [queryClient] = useState(
        () =>
            new QueryClient({
                defaultOptions: {
                    queries: {
                        staleTime: 30_000,
                        refetchOnWindowFocus: false,
                    },
                },
            })
    );

    return (
        <WagmiProvider config={wagmiConfig as Config}>
            <QueryClientProvider client={queryClient}>
                <ThemeProvider attribute="class" defaultTheme="dark" enableSystem={false}>
                    {children}
                    <Toaster
                        position="bottom-right"
                        toastOptions={{
                            style: {
                                background: "rgb(15 23 42)",
                                color: "rgb(226 232 240)",
                                border: "1px solid rgb(51 65 85)",
                            },
                        }}
                    />
                </ThemeProvider>
            </QueryClientProvider>
        </WagmiProvider>
    );
}

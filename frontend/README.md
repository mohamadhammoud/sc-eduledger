# EduLedger — Frontend dApp

Next.js 16 dApp that talks to the [`EduLedgerNFT` contract](../protocol) on Celo Sepolia.

## Stack

- **Next.js 16** (App Router, Turbopack) + **React 19**
- **Reown AppKit** + **wagmi v2** + **viem v2** for wallet & contract interactions
- **TanStack Query 5** for cache + on-chain data fetching
- **Tailwind CSS v4** + **Radix primitives** + **CVA** for styling
- **framer-motion** + **canvas-confetti** for the "feel"

## Setup

```bash
pnpm install
cp .env.example .env.local
```

Edit `.env.local` and add your **Reown projectId** (free at <https://cloud.reown.com>):

```bash
NEXT_PUBLIC_REOWN_PROJECT_ID=your_project_id_here
```

Then:

```bash
pnpm dev          # http://localhost:3000
pnpm build        # production build
pnpm start        # serve production build
```

## What's inside

| Path | What it does |
|---|---|
| `src/app/page.tsx` | Step 1 — landing page with live on-chain stats and Connect Wallet CTA |
| `src/app/marketplace/` | Step 2 — gated marketplace (Browse / My Library tabs, Mint, Buy, Relist) |
| `src/config/` | Reown AppKit + wagmi setup, single-network (Celo Sepolia) |
| `src/contracts/` | Typed ABI + per-chain address map |
| `src/hooks/` | One hook per contract domain — listings, mint, update, purchase, metadata, stats, chain guard |
| `src/components/ui/` | Radix-based atoms (Button, Card, Dialog, Badge, Skeleton) |
| `src/components/marketplace/` | MaterialCard, BuyButton (with royalty visualizer), RelistButton, MintDialog |
| `src/components/connect/` | HeroLanding + ConnectButton wrapper around `<appkit-button />` |
| `src/components/guards/` | WalletGuard (redirects to `/`), ChainGuard (force-switch to Celo Sepolia) |

## Two-step user flow

1. **`/`** — animated hero with live stats (total mints, total sales, volume) read directly from the contract. One CTA: **Connect Wallet** (Reown modal). On connect, auto-redirect to `/marketplace`.
2. **`/marketplace`** — gated by `WalletGuard`. Top bar with logo + wallet pill. `ChainGuard` banner if user is on the wrong network. Two tabs:
    - **Browse** — every active listing, fetched by event scan + multicall.
    - **My Library** — NFTs the connected wallet currently owns.

   Floating **Mint Material** CTA opens a dialog. Each card has a Buy button (or Relist if you own it). The Buy modal shows a **visual royalty breakdown** of where the payment goes — 10% platform / 5% creator royalty / 85% seller for resales, or 10% / 90% for primary sales.

## The "wow" moments

1. **Live stats on the landing** — mints + sales + volume update every 20s via `getLogs` against the contract.
2. **Royalty visualizer in the buy modal** — a stacked horizontal bar + per-line breakdown explains the contract's primary vs. secondary fee math at a glance.
3. **Confetti on successful purchase** — `canvas-confetti` fires when `useWaitForTransactionReceipt` resolves.
4. **IPFS metadata with graceful fallback** — `useTokenMetadata` fetches `tokenURI` JSON; if the image is missing, we render a deterministic gradient cover keyed off the token id so the grid is never blank.
5. **Toast deep-links to Blockscout** — every successful tx toast includes a "view on Blockscout" link.

## Wagmi-version pinning

Reown AppKit 1.8.x requires wagmi v2.x. We pin the transitive `@wagmi/connectors` to `7.2.1` via a `pnpm.overrides` block in `package.json` to keep the wagmi-2-compatible toolchain together. The peer-dep warning about `@wagmi/core@3.4.0` is a known false positive (the inspiration repo has the same warning and runs fine).

## Adding a new contract or chain

- **Address map** — extend `src/contracts/addresses.ts` with another chain id key.
- **Network** — add to `src/config/wagmi.ts`'s `networks` array. The `ChainGuard` will then permit either chain.
- **ABI** — drop a new typed-const ABI into `src/contracts/`.

## Limitations / non-goals (v1)

- **No IPFS upload from the UI** — users paste an `ipfs://` or `https://` URI to existing metadata. Adding NFT.Storage / web3.storage upload is the obvious next step.
- **Single chain** — Celo Sepolia only. No chain switcher dropdown.
- **No infinite scroll** — listings are loaded in one multicall. For >200 mints, switch to paginated event scanning.

## Deployed contract

`0xbB9a78128CfFd8Fd07Da1530678F662B61f01A7D` on Celo Sepolia (chain id `11142220`).
View on [Blockscout](https://celo-sepolia.blockscout.com/address/0xbB9a78128CfFd8Fd07Da1530678F662B61f01A7D).

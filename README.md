# EduLedger

A non-custodial ERC-721 marketplace for academic materials, deployed on **Celo Sepolia Testnet**.
Students mint course material as NFTs, list them for sale in one motion, and earn royalties on every resale.

This repository is split into two subprojects:

| Path | What it is | Docs |
|---|---|---|
| [`protocol/`](./protocol) | Solidity contracts + Foundry tests + deploy scripts | [protocol/README.md](./protocol/README.md) |
| [`frontend/`](./frontend) | Next.js dApp that talks to the deployed contract | [frontend/README.md](./frontend/README.md) |

## Deployed contract

| | |
|---|---|
| Network | Celo Sepolia Testnet |
| Chain ID | `11142220` |
| Address | [`0xbB9a78128CfFd8Fd07Da1530678F662B61f01A7D`](https://celo-sepolia.blockscout.com/address/0xbB9a78128CfFd8Fd07Da1530678F662B61f01A7D) |
| Platform owner | `0x927eCbf77127C423642e6e3459CFc0B2c08BeC0c` |

## Quick start

**Run the smart-contract tests:**

```bash
cd protocol
forge soldeer install
forge test
```

Expected: **36/36 passing**, 100% coverage on `src/EduLedgerNFT.sol`.

**Run the dApp locally:**

```bash
cd frontend
pnpm install
cp .env.example .env.local   # add your Reown projectId
pnpm dev
```

Then open http://localhost:3000, connect a wallet, switch to Celo Sepolia, and explore the marketplace.

## Demo flow

1. Land on `/` → see live on-chain stats, click **Connect Wallet**.
2. Auto-redirect to `/marketplace` → browse all active listings.
3. Click **Mint Material**, paste an `ipfs://` URI and a price → confirm tx.
4. New card appears in **My Library**.
5. Switch to a second wallet → click **Buy** → see the royalty breakdown → confirm.
6. Ownership flips, the original creator received 90% (primary sale).
7. New owner clicks **Relist** → second buyer purchases → 10/5/85 split applied.

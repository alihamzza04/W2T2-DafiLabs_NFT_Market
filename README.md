# Mintify - ERC-721 NFT Minting DApp

A full-stack NFT minting application where users can connect MetaMask, mint ERC-721 NFTs through a smart contract on a local blockchain, and view their minted NFTs with full details (token ID, owner address, metadata, image).

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Smart Contract | Solidity 0.8.28 + OpenZeppelin ERC-721 |
| Development Framework | Foundry (Forge, Anvil) |
| Frontend | React + TypeScript + Vite |
| Blockchain Interaction | Web3.js |
| Styling | Tailwind CSS |
| Icons | Lucide React |

## Project Structure

```
.
├── contracts/              # Foundry project (smart contracts)
│   ├── foundry.toml        # Foundry configuration
│   ├── src/
│   │   └── MintifyNFT.sol  # ERC-721 smart contract
│   ├── script/
│   │   └── Deploy.s.sol    # Deployment script
│   ├── test/
│   │   └── MintifyNFT.t.sol# Contract tests
│   └── lib/                # OpenZeppelin + forge-std (already installed)
│
├── public/                 # Static assets (NFT images live here)
│   ├── gorillaspider_nft_portrait.webp
│   └── cyber_monkey_nft.webp
│
├── src/                    # Frontend (React + TypeScript)
│   ├── contracts/
│   │   ├── MintifyNFT.ts   # Contract ABI + deployed address
│   │   └── web3Service.ts  # Web3.js service layer
│   ├── hooks/
│   │   ├── useWallet.ts    # MetaMask connection hook
│   │   └── useNFTCollection.ts # NFT data + minting hook
│   ├── components/
│   │   ├── Sidebar.tsx     # Navigation sidebar
│   │   ├── Header.tsx      # Top bar (wallet, network)
│   │   ├── MintForm.tsx    # NFT creation form + preview
│   │   ├── NFTCard.tsx     # Individual NFT display card
│   │   ├── GalleryView.tsx # All minted NFTs
│   │   ├── CollectionView.tsx # User's owned NFTs
│   │   └── ActivityView.tsx# Minting activity table
│   ├── App.tsx             # Main app component
│   └── main.tsx            # React entry point
│
├── package.json
└── README.md
```

## Prerequisites

1. **Node.js** (v18 or later) - [Download](https://nodejs.org/)
2. **Foundry** - Ethereum development toolkit (includes `forge` and `anvil`)
   ```bash
   curl -L https://foundry.paradigm.xyz | bash
   foundryup
   ```
3. **MetaMask** browser extension - [Install](https://metamask.io/)

All dependencies (npm packages + Foundry libraries) are already installed in this repo, so `npm install` and `forge install` are **not** required.

> **If `contracts/lib/` is ever missing** (e.g. after a fresh `git clone` or `git clean`), restore the Foundry deps. `forge install` requires a git repo, so clone the libraries directly:
> ```bash
> cd contracts
> mkdir -p lib && cd lib
> git clone --depth 1 https://github.com/OpenZeppelin/openzeppelin-contracts.git
> git clone --depth 1 https://github.com/foundry-rs/forge-std.git
> cd ../..
> ```

## Quick Start (run the whole demo)

Three terminals:

**Terminal 1 — Local blockchain:**
```bash
anvil
```
Starts a local Ethereum blockchain at `http://127.0.0.1:8545` with chain ID 31337. It prints 10 pre-funded test accounts. Keep this terminal running.

**Terminal 2 — Deploy the contract:**
```bash
cd contracts
PRIVATE_KEY=0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80 forge script script/Deploy.s.sol --rpc-url http://127.0.0.1:8545 --broadcast
```

The deploy prints something like:
```
MintifyNFT deployed to: 0x5FbDB2315678afecb367f032d93F642f64180aa3
```

> The frontend default in `src/contracts/MintifyNFT.ts` is `0x5FbDB2315678afecb367f032d93F642f64180aa3` — the standard address Anvil produces for the **first** deployment on a fresh chain. If you redeploy on a used chain, copy the printed address into that file.

**Terminal 3 — Start the frontend:**
```bash
npm run dev
```
Open `http://localhost:5173` in your browser.

### Optional: pre-mint the two bundled NFT images

To see the Gallery/My NFTs pages populated with `gorillaspider_nft_portrait.webp` and `cyber_monkey_nft.webp` right away, run:

```bash
npm run seed
```

> This deploys the contract (if not already deployed) and mints token #1 (Gorilla Spider) and token #2 (Cyber Monkey) to Anvil's first test account. It requires `anvil` running.

## Configure MetaMask

1. Open the MetaMask extension → network selector → **Add Network** → **Add a network manually**
2. Fill in:
   - **Network Name:** Anvil Local
   - **RPC URL:** `http://127.0.0.1:8545`
   - **Chain ID:** `31337`
   - **Currency Symbol:** `ETH`
3. Save, then **Import Account** → **Private Key**:
   `0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80`
4. This account has 10000 ETH pre-funded by Anvil. You can now mint NFTs for free.

## Use the App

1. Click **Connect Wallet** in the app and approve the MetaMask connection.
2. Go to the **Mint NFT** page.
3. Use the **Quick fill** buttons ("Gorilla Spider #1" / "Cyber Monkey #1") to pre-fill with the bundled images, or fill in a name, description, and image URL / file upload yourself.
4. Click **Mint NFT** and confirm the transaction in MetaMask.
5. View your minted NFT in **My NFTs** or the **Gallery**.

## Running Contract Tests

```bash
cd contracts
forge test -vv
```

Expected output: all 9 tests pass (minting, ownership, URI storage, events, transfers, total supply).

## Available Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start the dev server (localhost:5173) |
| `npm run build` | Build for production |
| `npm run typecheck` | Run TypeScript type checking |
| `npm run lint` | Run ESLint |
| `npm run chain` | Start anvil (localhost:8545) |
| `npm run deploy` | Deploy the contract to a running anvil |
| `npm run seed` | Deploy + pre-mint the two bundled NFT images |
| `forge test` (in `contracts/`) | Run contract tests |

## Smart Contract Details

**MintifyNFT** is an ERC-721 contract with:

- `mint(string tokenURI)` - Mints a new NFT to the caller with metadata
- `totalSupply()` - Returns the total number of NFTs minted
- `tokensOfOwner(address)` - Returns all token IDs owned by an address
- `tokenURI(uint256)` - Returns the metadata URI for a token
- `ownerOf(uint256)` - Returns the owner of a token
- `balanceOf(address)` - Returns the NFT count owned by an address
- Auto-incrementing token IDs starting from 1
- Emits `NFTMinted` event on every mint

## Troubleshooting

**MetaMask says "transaction may fail"**
- Make sure Anvil is running (`anvil` in a terminal)
- Make sure you're on the Anvil Local network (Chain ID 31337)

**NFTs not showing up after mint**
- Click the **Refresh** button on the Gallery/Collection page
- Check that the contract address in `src/contracts/MintifyNFT.ts` matches the deployed address

**"MetaMask not found" error**
- Install the MetaMask browser extension
- Refresh the page after installing

**Build fails after adding contract address**
- Make sure the address is a valid Ethereum address (starts with `0x`, 42 characters)
- Run `npm run typecheck` to see specific errors

**Forge command not found**
- Run `foundryup` to install/update Foundry
- Restart your terminal after installation

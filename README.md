# SwapWallet (local dev)

This repository is a demo decentralized swap-wallet built with Next.js + Ethers.js and a simple `SwapAndBalance` solidity contract. The app ships with a Hardhat deploy script so you can run and test the whole flow locally.

This README explains how to run the project locally, what the code currently does on-chain, and how to move to a public testnet if you want.

---

## Quick summary
- The frontend UI can perform real on-chain interactions (approve + call `executeSwap`) when you deploy the contracts and connect to a compatible provider.
- The repository includes a Hardhat script `scripts/deploy.js` that deploys three `TestToken` tokens and the `SwapAndBalance` contract to a local Hardhat node and writes deployment info to `public/swapwallet_deployment.json`.
- By default the demo is wired for a local Hardhat node. You can adapt it to any network (testnet/mainnet) by adjusting Hardhat config and providing RPC keys and a deploy key.

---

## Files of interest
- `contracts/SwapAndBalance.sol` — simple swap contract (ERC20 transfers, liquidity accounting). If deployed and called, it will move ERC20 tokens on-chain.
- `contracts/TestToken.sol` — simple ERC20 used for local testing.
- `scripts/deploy.js` — Hardhat deploy script which deploys tokens and swap contract and writes `public/swapwallet_deployment.json`.
- `lib/contract-utils.ts` — frontend helper that loads deployment info (from `localStorage` or `public/swapwallet_deployment.json`) and performs approves + `executeSwap` call.
- `components/swap/swap-interface.tsx` — Swap UI wired to call `executeContractSwap(...)` (so swaps will go on-chain if a valid deployment and provider are present).

---

## Local development (recommended)
1. Install dependencies

If you use npm:

```cmd
npm install
npm install --save-dev hardhat @nomicfoundation/hardhat-toolbox
```

If you use pnpm:

```cmd
pnpm install
pnpm add -D hardhat @nomicfoundation/hardhat-toolbox
```

2. Start the Hardhat node (new terminal)

```cmd
npx hardhat node
```

This starts a local JSON-RPC at `http://127.0.0.1:8545` and prints funded accounts you can use in MetaMask.

3. Deploy contracts to the local node (new terminal)

```cmd
npx hardhat run scripts/deploy.js --network localhost
```

This deploys TUSDC, TUSDT, TDAI, and SwapAndBalance, and writes `public/swapwallet_deployment.json` containing the contract addresses.

4. Run the Next.js app (new terminal)

```cmd
npm run dev
# or
pnpm dev
```

5. Connect MetaMask to the Hardhat local network
- RPC: `http://127.0.0.1:8545`
- Import one of the private keys printed by `npx hardhat node` into MetaMask.

6. Use the app
- Go to Dashboard → Swap, select tokens deployed by the script and perform swaps. The UI will create a pending entry and then a completed/failed entry after the transaction confirms.

---

## Does this run "on-chain" or only locally?
- The code now supports real on-chain transactions. However, the default deploy script in this repo targets a local Hardhat node (localhost), so it is an on-chain execution against your local blockchain instance. That is still "on-chain" but not on public networks.
- To interact with a public testnet (Sepolia, Mumbai, etc.) you must deploy the contracts to that network and configure the frontend/provider accordingly. The app will use the provider injected by the browser wallet (MetaMask) — so ensuring MetaMask points to the same network the contracts were deployed to is required.

---

## Deploying to a public testnet (high level)
1. Add a `.env` file at the repo root with values like:

```
RPC_URL_SEPOLIA=https://sepolia.infura.io/v3/YOUR_INFURA_KEY
PRIVATE_KEY=0xYOUR_DEPLOYER_PRIVATE_KEY
```

2. Update `hardhat.config.js` to include the testnet configuration and require `dotenv`.

3. Modify `scripts/deploy.js` to use `hre.network.name` and to use `ethers.getSigners()` (works with provided PRIVATE_KEY via `hardhat.config.js`).

4. Run:

```cmd
npx hardhat run scripts/deploy.js --network sepolia
```

5. In the browser, connect MetaMask to Sepolia and use the deployed tokens/Swap contract addresses (the deploy script can be extended to write network-specific deployment files the frontend can consume).

Important: never deploy with a private key that holds real funds on mainnet unless you fully intend to.

---

## Recommended next steps (I can help automate any of these)
- Extend `scripts/deploy.js` to call `addSupportedToken` and `addLiquidity` so the Swap contract is ready to accept swaps immediately after deploy.
- Add a `deploy:sepolia` script and environment variable handling so you can deploy to testnets easily.
- Add more robust UI flows: show pending tx status by watching receipts, allow native ETH swaps, and handle token decimals/approvals more gracefully.

---

## Safety notes
- The `SwapAndBalance` contract does transfer tokens. On public networks real assets move — test on localhost or a testnet with test tokens first.
- Double-check network configuration before sending transactions from MetaMask.

---

If you'd like, I can now:
- Extend the deploy script to register tokens + provide liquidity (recommended), or
- Add the testnet deploy flow including `.env` handling, or
- Add small UI improvements (in-place swap status updates, confirmation modal).

Which should I do next?
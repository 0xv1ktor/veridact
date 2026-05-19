# Veridact

Veridact is a GenLayer-powered voting game for subjective questions. A user creates a room with a yes/no prompt, other users vote, and the room can later be resolved through GenLayer AI consensus. Voters earn XP when their vote matches the final outcome.

The app is intentionally small and focused. It only exposes the flows supported by the current Intelligent Contract:

- Create a room
- Connect a wallet
- Vote yes or no
- Resolve a room with AI consensus
- View vote counts and final outcome
- View the XP leaderboard

## Tech Stack

- Next.js App Router
- TypeScript
- Tailwind CSS
- GenLayer Intelligent Contract
- `genlayer-js`
- Raw EIP-6963 wallet discovery
- EIP-1193 wallet provider requests

## Project Structure

```txt
app/
  page.tsx                 Home page and room creation flow
  [roomId]/page.tsx        Room view, voting, and resolution flow
  api/genlayer/route.ts    Server-side proxy for GenLayer StudioNet RPC

components/
  ConnectWalletButton.tsx  Wallet trigger and connected state
  WalletModal.tsx          EIP-6963 wallet selection modal
  CreateRoom.tsx           Room creation form
  RoomState.tsx            Room prompt, status, timer, and outcome
  VotingPanel.tsx          Yes/no voting and resolve button
  Leaderboard.tsx          XP leaderboard

context/
  WalletContext.tsx        Global wallet provider, address, and chain state

lib/
  eip6963.ts               Wallet discovery logic and types
  genlayer.ts              GenLayer read/write helpers
  errors.ts                User-friendly error mapping

veridact.py               GenLayer Intelligent Contract
```

## How GenLayer Is Integrated

### Intelligent Contract

The contract lives in `veridact.py`. It stores rooms, votes, and XP.

Write methods:

- `create_room(room_id, prompt)`
- `submit_vote(room_id, vote)`
- `resolve_room(room_id)`

Read methods:

- `get_room(room_id)`
- `get_votes(room_id)`
- `get_leaderboard()`

The `resolve_room` method uses `gl.nondet.exec_prompt` and `gl.eq_principle.strict_eq` to produce a final yes/no/undetermined outcome through GenLayer consensus.

### Frontend Reads

Reads are handled in `lib/genlayer.ts` using `genlayer-js`:

```ts
genlayerRead(CONTRACT_ADDRESS, "get_room", [roomId]);
genlayerRead(CONTRACT_ADDRESS, "get_votes", [roomId]);
genlayerRead(CONTRACT_ADDRESS, "get_leaderboard", []);
```

The GenLayer client points to the local Next.js proxy at `/api/genlayer`. The proxy forwards requests to:

```txt
https://studio.genlayer.com/api
```

This avoids browser-side RPC issues and keeps GenLayer RPC reads behind a same-origin route.

### Frontend Writes

Writes are routed through GenLayer StudioNet's consensus contract. The app:

1. Requests a wallet account.
2. Switches or adds GenLayer StudioNet.
3. Encodes the target contract call with `genlayer-js`.
4. Wraps the call for the consensus contract's `addTransaction`.
5. Sends the transaction through the selected wallet provider.

The deployed contract address is currently configured in:

- `app/page.tsx`
- `app/[roomId]/page.tsx`

Current contract address:

```txt
0x32cF753722140d4C23Ee139df1b9F2BDAc2e042b
```

### Wallet Integration

Wallet discovery uses EIP-6963, not wagmi or RainbowKit.

On page load, the app silently listens for:

```txt
eip6963:announceProvider
```

It dispatches:

```txt
eip6963:requestProvider
```

Detected wallets are shown only after the user clicks `Connect Wallet`.

The selected provider and address are stored in `context/WalletContext.tsx`.

## Requirements

- Node.js 18 or newer
- npm
- A browser wallet that supports injected EVM providers
- Access to GenLayer StudioNet

Recommended wallets:

- MetaMask
- Coinbase Wallet
- Rabby

## Installation

Clone the project and install dependencies:

```bash
npm install
```

Start the local development server:

```bash
npm run dev
```

Open:

```txt
http://localhost:3000
```

## Available Scripts

```bash
npm run dev
```

Runs the Next.js development server.

```bash
npm run build
```

Builds the app for production.

```bash
npm run start
```

Starts the production build.

```bash
npm run test:run
```

Runs Vitest once. The project currently has the test runner configured, but no test files are included yet.

## Using the App

1. Open the app in a browser.
2. Click `Connect Wallet`.
3. Select a detected wallet.
4. Approve account access.
5. Allow the app to switch or add GenLayer StudioNet.
6. Create a room with a unique room ID and a yes/no prompt.
7. Share the room URL.
8. Vote yes or no from a connected wallet.
9. After the countdown expires, resolve the room with AI consensus.
10. Check the final outcome and leaderboard.

## GenLayer StudioNet

The app uses the GenLayer StudioNet chain config from `genlayer-js/chains`.

Expected chain ID:

```txt
61999
```

Hex chain ID:

```txt
0xF22F
```

Native currency:

```txt
GEN
```

RPC:

```txt
https://studio.genlayer.com/api
```

## Deploying the Contract

The Intelligent Contract source is in:

```txt
veridact.py
```

After deploying it through GenLayer Studio or your GenLayer deployment flow, copy the deployed address into both frontend pages:

```txt
app/page.tsx
app/[roomId]/page.tsx
```

Look for:

```ts
const CONTRACT_ADDRESS = "...";
```

## Deployment

The frontend is a standard Next.js app and can be deployed to Vercel or another Node-compatible host.

For production deployment:

```bash
npm run build
```

Then run:

```bash
npm run start
```

The `/api/genlayer` route uses the Node.js runtime, so deploy to an environment that supports Node serverless functions or a Node server.

## Troubleshooting

### No wallet appears in the modal

Install or enable a browser wallet, then refresh the page. The app supports EIP-6963 discovery and also includes a legacy `window.ethereum` fallback.

### Wallet connects but transactions fail

Check that the wallet is on GenLayer StudioNet. The app attempts to switch or add the chain automatically, but some wallets may require manual confirmation.

### GenLayer reads timeout

The app proxies GenLayer RPC reads through `/api/genlayer`. If requests timeout, GenLayer StudioNet may be slow or temporarily unavailable. Try again after a moment.

### Room is not found after creation

GenLayer consensus can take time. The app polls the contract after room creation, but if verification times out, wait briefly and open the room URL again.

### Vitest reports no test files

The test runner is installed, but the project does not currently include test files.

## Notes

The current contract does not expose a global room index, user profiles, comments, or activity feeds. The UI intentionally avoids those features until the contract supports them.

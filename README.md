# Proof of Good 🌱

> **A SocialFi platform on Solana where companies fund community challenges and participants earn rewards for verified real-world good deeds — every action recorded on-chain, every reward distributed automatically.**

Built by three MSc FinTech students at the University of Birmingham, inspired by a shared passion for community, social good, and blockchain technology.

---

## 🎥 Demo Video

> https://drive.google.com/file/d/1MGe-mPeCSsuSDxTzi6gzAca1tjj_8Mcq/view?usp=drive_link

---

## 🌐 Live App

> [https://madihasiddiqzafar.github.io/proof-of-good](https://madihasiddiqzafar.github.io/proof-of-good)

**Network:** Solana Devnet only — no real money involved.

---

## 🔗 On-Chain Details

| | |
|---|---|
| **Program ID** | `EDjzi1LUdi5FkQSaSYr6D1sxCzVAu84aoYTaCdtkokgG` |
| **Network** | Solana Devnet |
| **Explorer** | [View Program on Solana Explorer](https://explorer.solana.com/address/EDjzi1LUdi5FkQSaSYr6D1sxCzVAu84aoYTaCdtkokgG?cluster=devnet) |

---

## 👁️ Judge / Guest Access

We have included a **Judge View** option on every page so you can explore the app without needing to install Phantom wallet or hold any SOL.

### How to use it

1. Open the live app
2. Click the **"👁 Judge View"** button in the top navigation bar (next to Connect Wallet)
3. This loads one of our pre-funded demo wallets in read-only mode

### What you can see in Judge View

| Page | What's visible |
|---|---|
| **Landing page** | Full UI, how it works, connect flow |
| **Missions page** | Live challenges loaded from Solana — limited without wallet signing |
| **Company Dashboard** |  Created challenges, Create Challenge form, Approve & Distribute SOL form |
| **What's Next** | Full roadmap — no wallet required |

### ⚠️ Limitations of Judge View

Judge View uses a **public key only** — no private key is shared or stored. This means:

- **User Dashboard** — cannot be fully viewed in Judge View. The dashboard requires an active wallet connection to fetch participant accounts and display mission history. You will see the wallet gate screen.
- **Missions page** — active challenges load from the blockchain, but the **Join Mission** button requires a real wallet signature to fire the on-chain transaction. It cannot be triggered in read-only mode.
- **Submit Proof** — requires a wallet signature to submit the proof URI on-chain. Not accessible in Judge View.
- **Approve & Distribute SOL** — the form is visible and pre-fillable in Judge View, but submitting requires the company wallet to sign the transaction. This cannot be done in read-only mode.

**We strongly recommend watching the demo video** to see the full end-to-end flow — company creates challenge, user joins, submits proof, company approves, SOL transfers live on Solana.

---

## 🚀 Full Demo Flow

For judges who have Phantom wallet installed:

1. Install [Phantom Wallet](https://phantom.app)
2. Enable **Testnet Mode** in Phantom: Settings → Developer Settings → Toggle Testnet Mode ON → Select **Solana Devnet**
3. Open the app and click **Connect Wallet**
4. Click **Get 2 SOL (Airdrop)** on the dashboard to fund your wallet
5. Follow the flow below:

```
Company Dashboard  →  Create Challenge  →  Fund Mission Pool
       ↓
Missions Page  →  Join Mission  →  On-chain participant account created
       ↓
Submit Proof  →  Paste IPFS link  →  Proof stored on-chain
       ↓
Company Dashboard  →  Approve Proof  →  SOL transfers to user wallet
       ↓
User Dashboard  →  Balance increases  →  View transaction on Solana Explorer
```

> ⚠️ **Devnet only.** If you connect a Mainnet wallet, the app will detect it automatically and block the connection with an error banner.

---

## 🛠️ Built With

| Technology | Purpose |
|---|---|
| **Solana** | Blockchain infrastructure |
| **Anchor Framework** | Smart contract development |
| **Rust** | On-chain program language |
| **@solana/web3.js** | Frontend blockchain interaction |
| **Phantom Wallet** | User wallet connection |
| **IPFS** | Decentralised proof photo storage |
| **HTML / Tailwind CSS** | Frontend UI |
| **Solana Playground** | Program deployment and testing |

---

## 📄 Smart Contract

The on-chain program (`lib.rs`) implements four instructions:

| Instruction | Description |
|---|---|
| `createChallenge` | Company deploys a challenge with title, reward pool, and participant cap |
| `joinChallenge` | User joins a challenge — creates a participant account on-chain |
| `submitProof` | User submits an IPFS proof URI — stored immutably on-chain |
| `approveAndDistribute` | Company approves proof — SOL transfers automatically from mission pool to user wallet |

---

## 🗺️ What's Next

We are building from MVP to a platform companies and communities depend on. Key roadmap items:

- **Impact Points System** — points-first reward model for regulatory compliance, with vouchers, discounts, and fiat as reward options alongside SOL
- **Live Impact Score & ESG Dashboard** — real-time verifiable impact reporting to replace static CSR PDFs
- **AI-Assisted Verification** — duplicate detection, GPS validation, before/after comparison
- **Account Compression** — Solana ZK compression to reduce per-participant costs by up to 1000x
- **Soulbound Badges** — non-transferable on-chain identity built from verified good deeds
- **Team Missions & Leaderboards** — schools, workplaces, and community groups competing together

See the full roadmap in the [What's Next](whats-next.html) page of the app.

---

## 👥 The Team

Three MSc FinTech students at the **University of Birmingham Business School**, brought together by a shared passion for community, social good, and blockchain — inspired by Professor Dr Francesco.

| | |
|---|---|
| **Win** | Frontend development & Web3 integration |
| **Madiha** | Blockchain & on-chain program development |
| **Sahar** | Product vision & User Experience |

> *"We chose Solana because we've been part of Superteam UK since 2025 — we've seen founders use this technology to genuinely change lives, and we wanted to be part of that."*

---

## ⚖️ Regulatory Note

This demo uses Solana Devnet — no real money is involved. In production, we adopt a **points-first model** for mainstream adoption, with SOL rewards available as an optional rail where legally appropriate. This approach aligns with FCA cryptoasset financial promotion guidance and ensures the platform is accessible to councils, schools, charities, and corporates without regulatory friction.

---

*© 2026 Proof of Good Protocol — University of Birmingham*

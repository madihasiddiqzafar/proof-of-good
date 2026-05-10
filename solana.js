// ─────────────────────────────────────────────
//  Proof of Good — Shared Solana Integration
//  Uses: @solana/web3.js (CDN), Anchor IDL inline
// ─────────────────────────────────────────────

const PROGRAM_ID = "EDjzi1LUdi5FkQSaSYr6D1sxCzVAu84aoYTaCdtkokgG";
const DEVNET_ENDPOINT = "https://api.devnet.solana.com";
const DEVNET_GENESIS = "EtWTRABZaYq6iMfeYKouRu166VU2xqa1wcaWoxPkrZBG";
const EXPLORER_BASE = "https://explorer.solana.com/tx/";

const IDL = {
  version: "0.1.0",
  name: "proof_of_good",
  instructions: [
    {
      name: "createChallenge",
      accounts: [
        { name: "challenge", isMut: true, isSigner: true },
        { name: "company", isMut: true, isSigner: true },
        { name: "systemProgram", isMut: false, isSigner: false },
      ],
      args: [
        { name: "title", type: "string" },
        { name: "rewardAmount", type: "u64" },
        { name: "maxParticipants", type: "u8" },
      ],
    },
    {
      name: "joinChallenge",
      accounts: [
        { name: "challenge", isMut: true, isSigner: false },
        { name: "participant", isMut: true, isSigner: true },
        { name: "user", isMut: true, isSigner: true },
        { name: "systemProgram", isMut: false, isSigner: false },
      ],
      args: [],
    },
    {
      name: "submitProof",
      accounts: [
        { name: "participant", isMut: true, isSigner: false },
        { name: "user", isMut: false, isSigner: true },
      ],
      args: [{ name: "proofUri", type: "string" }],
    },
    {
      name: "approveAndDistribute",
      accounts: [
        { name: "challenge", isMut: true, isSigner: false },
        { name: "participant", isMut: true, isSigner: false },
        { name: "user", isMut: true, isSigner: false },
        { name: "company", isMut: false, isSigner: true },
        { name: "systemProgram", isMut: false, isSigner: false },
      ],
      args: [],
    },
  ],
  accounts: [
    {
      name: "Challenge",
      type: {
        kind: "struct",
        fields: [
          { name: "authority", type: "publicKey" },
          { name: "title", type: "string" },
          { name: "rewardAmount", type: "u64" },
          { name: "maxParticipants", type: "u8" },
          { name: "participantCount", type: "u8" },
          { name: "verifiedCount", type: "u8" },
          { name: "isActive", type: "bool" },
        ],
      },
    },
    {
      name: "Participant",
      type: {
        kind: "struct",
        fields: [
          { name: "user", type: "publicKey" },
          { name: "challenge", type: "publicKey" },
          { name: "proofUri", type: "string" },
          { name: "isVerified", type: "bool" },
        ],
      },
    },
  ],
  errors: [
    {
      code: 6000,
      name: "ChallengeNotActive",
      msg: "This challenge is no longer active",
    },
    { code: 6001, name: "ChallengeFull", msg: "This challenge is full" },
    {
      code: 6002,
      name: "Unauthorized",
      msg: "You are not authorized to perform this action",
    },
    {
      code: 6003,
      name: "AlreadySubmitted",
      msg: "Proof has already been submitted",
    },
    {
      code: 6004,
      name: "NoProofSubmitted",
      msg: "No proof has been submitted yet",
    },
    {
      code: 6005,
      name: "AlreadyVerified",
      msg: "This participant has already been verified",
    },
    {
      code: 6006,
      name: "MathError",
      msg: "Math error during reward calculation",
    },
  ],
};

// ── Guest / Judge wallets (public keys only — read-only) ──
const GUEST_USER_ADDRESS = "XP8vrDQzGRuciA7RYUdMqey7ieJEbQZ6Jo1P6wskRg2";
const GUEST_COMPANY_ADDRESS = "44nSf6oAUc5vb4Si3SukMSYenjz9NrUBz46tqgMUDV2t";

// Global state
window.POG = {
  walletAddress: null,
  isGuest: false,
  connection: null,
  program: null,

  // Initialise connection
  init() {
    this.connection = new solanaWeb3.Connection(DEVNET_ENDPOINT, "confirmed");
  },

  // ── Network guard ─────────────────────────────────────
  async checkDevnet() {
    const genesis = await this.connection.getGenesisHash();
    return genesis === DEVNET_GENESIS;
  },

  // ── Connect wallet with full devnet guard ─────────────
  async connectWallet(onSuccess) {
    if (!window.solana || !window.solana.isPhantom) {
      showToast("Please install Phantom wallet first!", "wallet");
      setTimeout(() => window.open("https://phantom.app", "_blank"), 1500);
      return;
    }
    try {
      const response = await window.solana.connect();
      const address = response.publicKey.toString();

      // Network check
      const isDevnet = await this.checkDevnet();
      if (!isDevnet) {
        await window.solana.disconnect();
        showToast(
          "⚠️ Mainnet detected! Please switch Phantom to Devnet.",
          "error",
        );
        showNetworkError();
        return;
      }

      this.walletAddress = address;
      const short = address.slice(0, 4) + "..." + address.slice(-4);
      const btn = document.getElementById("connectBtn");
      if (btn) {
        btn.textContent = short;
        btn.classList.add("connected");
      }
      await this.updateBalance();
      if (onSuccess) onSuccess(address);
    } catch (e) {
      showToast("Connection cancelled.", "error");
    }
  },

  // Auto-reconnect silently
  async autoConnect(onSuccess) {
    if (window.solana && window.solana.isPhantom) {
      try {
        const r = await window.solana.connect({ onlyIfTrusted: true });
        const isDevnet = await this.checkDevnet();
        if (!isDevnet) return;
        this.walletAddress = r.publicKey.toString();
        const short =
          this.walletAddress.slice(0, 4) + "..." + this.walletAddress.slice(-4);
        const btn = document.getElementById("connectBtn");
        if (btn) btn.textContent = short;
        await this.updateBalance();
        if (onSuccess) onSuccess(this.walletAddress);
      } catch {}
    }
  },

  // ── SOL balance ───────────────────────────────────────
  async getBalance(pubkeyStr) {
    try {
      const pk = new solanaWeb3.PublicKey(pubkeyStr);
      const lamports = await this.connection.getBalance(pk);
      return (lamports / solanaWeb3.LAMPORTS_PER_SOL).toFixed(4);
    } catch {
      return "0.0000";
    }
  },

  async updateBalance() {
    if (!this.walletAddress) return;
    const bal = await this.getBalance(this.walletAddress);
    const el = document.getElementById("solBalance");
    if (el) el.textContent = bal + " SOL";
  },

  // ── Airdrop ───────────────────────────────────────────
  async airdrop() {
    if (!this.walletAddress) {
      showToast("Connect wallet first!", "wallet");
      return;
    }
    try {
      showToast("Requesting 2 SOL airdrop...", "downloading");
      const pk = new solanaWeb3.PublicKey(this.walletAddress);
      const sig = await this.connection.requestAirdrop(
        pk,
        2 * solanaWeb3.LAMPORTS_PER_SOL,
      );
      await this.connection.confirmTransaction(sig, "confirmed");
      await this.updateBalance();
      showToast("2 SOL airdropped successfully!", "check_circle");
      showExplorerLink(sig);
    } catch (e) {
      showToast("Airdrop failed. Try again in 30s (rate limited).", "error");
    }
  },

  // ── Fund challenge account with SOL ──────────────────
  async fundChallenge(challengePubkey, lamports) {
    const tx = new solanaWeb3.Transaction().add(
      solanaWeb3.SystemProgram.transfer({
        fromPubkey: new solanaWeb3.PublicKey(this.walletAddress),
        toPubkey: challengePubkey,
        lamports,
      }),
    );
    const { blockhash } = await this.connection.getLatestBlockhash();
    tx.recentBlockhash = blockhash;
    tx.feePayer = new solanaWeb3.PublicKey(this.walletAddress);
    const signed = await window.solana.signTransaction(tx);
    const sig = await this.connection.sendRawTransaction(signed.serialize());
    await this.connection.confirmTransaction(sig, "confirmed");
    return sig;
  },

  // ── Guest / Judge mode ────────────────────────────────
  async connectAsGuest(role, onSuccess) {
    const address =
      role === "company" ? GUEST_COMPANY_ADDRESS : GUEST_USER_ADDRESS;
    this.walletAddress = address;
    this.isGuest = true;
    const short = address.slice(0, 4) + "..." + address.slice(-4);
    const btn = document.getElementById("connectBtn");
    if (btn) {
      btn.textContent = "👁 Guest: " + short;
    }
    showGuestBanner();
    await this.updateBalance();
    if (onSuccess) onSuccess(address);
  },

  // Explorer URL helper
  explorerUrl(sig) {
    return `${EXPLORER_BASE}${sig}?cluster=devnet`;
  },
};

// ── UI Helpers (shared across all pages) ─────────────
function showToast(msg, icon = "check_circle") {
  const toast = document.getElementById("toast");
  if (!toast) return;
  document.getElementById("toast-msg").textContent = msg;
  document.getElementById("toast-icon").textContent = icon;
  toast.style.opacity = "1";
  toast.style.pointerEvents = "auto";
  clearTimeout(window._toastTimer);
  window._toastTimer = setTimeout(() => {
    toast.style.opacity = "0";
    toast.style.pointerEvents = "none";
  }, 4000);
}

function showExplorerLink(sig) {
  const el = document.getElementById("explorerLink");
  if (!el) return;
  el.href = window.POG.explorerUrl(sig);
  el.classList.remove("hidden");
}

function showGuestBanner() {
  const el = document.getElementById("guestBanner");
  if (el) el.classList.remove("hidden");
}

function showNetworkError() {
  const el = document.getElementById("networkError");
  if (el) el.classList.remove("hidden");
}

// Init on load
window.addEventListener("load", () => {
  window.POG.init();
});

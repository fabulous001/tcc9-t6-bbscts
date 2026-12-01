
"use client";

import { useEffect, useState } from "react";
import { BrowserProvider, formatEther } from "ethers";
import {
  Wallet,
  LogOut,
  Copy,
  Check,
  AlertCircle,
  ExternalLink,
} from "lucide-react";

declare global {
  interface Window {
    ethereum?: {
      request: (args: {
        method: string;
        params?: unknown[];
      }) => Promise<unknown>;
      on: (event: string, callback: (...args: unknown[]) => void) => void;
      removeListener: (
        event: string,
        callback: (...args: unknown[]) => void
      ) => void;
    };
  }
}

const SEPOLIA_CHAIN_ID = "0xaa36a7";

export default function WalletConnect() {
  const [address, setAddress] = useState("");
  const [balance, setBalance] = useState("");
  const [isConnected, setIsConnected] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  const [network, setNetwork] = useState("");
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  async function updateWallet(account: string) {
    if (!window.ethereum || !account) return;

    try {
      const provider = new BrowserProvider(window.ethereum);
      const signer = await provider.getSigner(account);
      const walletAddress = await signer.getAddress();
      const networkInfo = await provider.getNetwork();
      const walletBalance = await provider.getBalance(walletAddress);

      setAddress(walletAddress);
      setBalance(formatEther(walletBalance));
      setNetwork(
        networkInfo.chainId.toString() === "11155111"
          ? "Sepolia Testnet"
          : `Chain ID: ${networkInfo.chainId.toString()}`
      );
      setIsConnected(true);
      setError("");
    } catch (err) {
      console.error("Wallet update failed:", err);
      setError("Unable to retrieve wallet information.");
    }
  }

  async function connectWallet() {
    if (!window.ethereum) {
      setError("MetaMask was not detected. Please install or unlock MetaMask.");
      return;
    }

    setIsConnecting(true);
    setError("");

    try {
      const accounts = (await window.ethereum.request({
        method: "eth_requestAccounts",
      })) as string[];

      if (!accounts || accounts.length === 0) {
        throw new Error("No wallet account was selected.");
      }

      await updateWallet(accounts[0]);
    } catch (err) {
      console.error("Wallet connection failed:", err);
      setError("Wallet connection was unsuccessful. Please try again.");
    } finally {
      setIsConnecting(false);
    }
  }

  async function disconnectWallet() {
    // This clears the wallet from the TraceChain interface.
    // It does not revoke MetaMask's site permission.
    setAddress("");
    setBalance("");
    setNetwork("");
    setIsConnected(false);
    setError("");
  }

  async function copyAddress() {
    if (!address) return;

    try {
      await navigator.clipboard.writeText(address);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setError("Unable to copy wallet address.");
    }
  }

  useEffect(() => {
    if (!window.ethereum) return;

    const handleAccountsChanged = (...args: unknown[]) => {
      const accounts = args[0] as string[];

      if (!accounts || accounts.length === 0) {
        setAddress("");
        setBalance("");
        setNetwork("");
        setIsConnected(false);
      } else {
        void updateWallet(accounts[0]);
      }
    };

    const handleChainChanged = () => {
      window.location.reload();
    };

    window.ethereum.on("accountsChanged", handleAccountsChanged);
    window.ethereum.on("chainChanged", handleChainChanged);

    return () => {
      window.ethereum?.removeListener(
        "accountsChanged",
        handleAccountsChanged
      );
      window.ethereum?.removeListener(
        "chainChanged",
        handleChainChanged
      );
    };
  }, []);

  return (
    <div className="w-full max-w-sm rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-4 flex items-center gap-3">
        <div className="rounded-xl bg-teal-50 p-3">
          <Wallet size={22} className="text-teal-700" />
        </div>

        <div>
          <h3 className="font-bold text-slate-900">Wallet Connection</h3>
          <p className="text-xs text-slate-500">
            Connect your MetaMask wallet
          </p>
        </div>
      </div>

      {!isConnected ? (
        <button
          onClick={connectWallet}
          disabled={isConnecting}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-teal-700 px-4 py-3 text-sm font-semibold text-white transition hover:bg-teal-800 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <Wallet size={17} />
          {isConnecting ? "Connecting..." : "Connect MetaMask"}
        </button>
      ) : (
        <div>
          <div className="rounded-xl bg-emerald-50 p-4">
            <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-emerald-700">
              <Check size={17} />
              Wallet Connected
            </div>

            <p className="break-all text-xs leading-5 text-slate-600">
              {address}
            </p>

            <button
              onClick={copyAddress}
              className="mt-3 inline-flex items-center gap-2 text-xs font-semibold text-teal-700 hover:text-teal-900"
            >
              {copied ? <Check size={14} /> : <Copy size={14} />}
              {copied ? "Copied" : "Copy Address"}
            </button>
          </div>

          <div className="mt-4 space-y-3">
            <div className="flex justify-between gap-3 text-sm">
              <span className="text-slate-500">Network</span>
              <span className="font-semibold text-slate-800">
                {network}
              </span>
            </div>

            <div className="flex justify-between gap-3 text-sm">
              <span className="text-slate-500">Balance</span>
              <span className="font-semibold text-slate-800">
                {Number(balance).toFixed(5)} ETH
              </span>
            </div>
          </div>

          {network !== "Sepolia Testnet" && (
            <div className="mt-4 rounded-xl bg-amber-50 p-3 text-xs leading-5 text-amber-800">
              You are not connected to Sepolia. Switch networks in MetaMask
              before using TraceChain's Sepolia blockchain features.
            </div>
          )}

          {network === "Sepolia Testnet" && (
            <p className="mt-4 flex items-center gap-2 text-xs font-medium text-emerald-700">
              <Check size={14} />
              Connected to Sepolia Testnet
              <ExternalLink size={13} />
            </p>
          )}

          <button
            onClick={disconnectWallet}
            className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
          >
            <LogOut size={16} />
            Disconnect from TraceChain
          </button>
        </div>
      )}

      {error && (
        <div className="mt-4 flex items-start gap-2 rounded-xl bg-red-50 p-3 text-xs leading-5 text-red-700">
          <AlertCircle size={16} className="mt-0.5 shrink-0" />
          {error}
        </div>
      )}

      <p className="mt-4 text-center text-xs leading-5 text-slate-400">
        Your wallet remains under your control. Never share your recovery
        phrase or private key.
      </p>
    </div>
  );
}

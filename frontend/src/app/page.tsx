
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import WalletConnect from "@/components/WalletConnect";
import {
  getDashboardData,
  STATUS_NAMES,
  type DashboardData,
} from "@/lib/dashboard-data";

const navigation = [
  { label: "Overview", icon: "▦", href: "/" },
  { label: "Products", icon: "▣", href: "/products" },
  { label: "Batch Tracking", icon: "◈", href: "/batches" },
  { label: "Shipments", icon: "⇢", href: "/shipments" },
  { label: "Verification", icon: "✓", href: "/verify" },
];

const CONTRACT_ADDRESS =
  "0x5bC73B29410a8Fb73E7cB00f5c149319ECAA8934";

function getStatusColor(status: string) {
  switch (status) {
    case "Delivered":
      return "bg-green-100 text-green-700";
    case "In Transit":
      return "bg-orange-100 text-orange-700";
    case "At Supplier":
    case "At Distributor":
    case "At Retailer":
      return "bg-blue-100 text-blue-700";
    default:
      return "bg-slate-100 text-slate-700";
  }
}

export default function Home() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    let cancelled = false;

    async function loadDashboard() {
      setLoading(true);
      setError("");

      try {
        const result = await getDashboardData();

        if (!cancelled) {
          setData(result);
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : "Unable to load blockchain data."
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    void loadDashboard();

    return () => {
      cancelled = true;
    };
  }, [refreshKey]);

  const batches = data?.batches ?? [];

  const activeShipments = batches.filter(
    (batch) => batch.status >= 1 && batch.status <= 4
  ).length;

  const deliveredBatches = batches.filter(
    (batch) => batch.status === 5
  ).length;

  const stats = [
    {
      label: "Registered Products",
      value: data?.products.length ?? 0,
      description: "Recorded on blockchain",
      icon: "▣",
      color: "bg-blue-50 text-blue-700",
    },
    {
      label: "Tracked Batches",
      value: batches.length,
      description: "Registered batch records",
      icon: "◈",
      color: "bg-teal-50 text-teal-700",
    },
    {
      label: "Active Shipments",
      value: activeShipments,
      description: "Currently in the supply chain",
      icon: "⇢",
      color: "bg-orange-50 text-orange-700",
    },
    {
      label: "Delivered Batches",
      value: deliveredBatches,
      description: "Successfully delivered",
      icon: "✓",
      color: "bg-purple-50 text-purple-700",
    },
  ];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 md:flex">
      {/* Sidebar */}
      <aside className="flex w-full shrink-0 flex-col bg-[#101c2c] text-white md:min-h-screen md:w-64">
        <div className="flex items-center gap-3 border-b border-white/10 px-6 py-6">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-500 text-xl font-bold">
            T
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-wide">TraceChain</h1>
            <p className="text-xs text-slate-400">
              Supply Chain Intelligence
            </p>
          </div>
        </div>

        <div className="px-5 py-6">
          <p className="mb-4 text-xs font-semibold uppercase tracking-widest text-slate-500">
            Main Menu
          </p>

          <nav className="space-y-2">
            {navigation.map((item) => (
              <Link
                key={item.label}
                href={item.href}
                className={`flex items-center gap-3 rounded-lg px-4 py-3 text-sm transition ${
                  item.href === "/"
                    ? "bg-teal-600 font-semibold text-white"
                    : "text-slate-300 hover:bg-white/10 hover:text-white"
                }`}
              >
                <span className="text-lg">{item.icon}</span>
                {item.label}
              </Link>
            ))}
          </nav>
        </div>

        <div className="mt-auto hidden border-t border-white/10 p-5 md:block">
          <div className="rounded-xl bg-white/5 p-4">
            <p className="text-sm font-semibold">Blockchain Secured</p>
            <p className="mt-2 text-xs leading-5 text-slate-400">
              Supply chain records are designed to be verifiable on the
              Ethereum blockchain.
            </p>
            <div className="mt-3 flex items-center gap-2 text-xs text-teal-400">
              <span className="h-2 w-2 rounded-full bg-teal-400" />
              Sepolia Testnet
            </div>
          </div>
        </div>
      </aside>

      {/* Main Dashboard */}
      <main className="min-w-0 flex-1">
        {/* Top Navigation */}
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 bg-white px-5 py-5 md:px-8">
          <div>
            <p className="text-sm text-slate-500">
              Supply Chain Management
            </p>
            <h2 className="text-xl font-bold text-slate-900">
              Dashboard Overview
            </h2>
          </div>

          <div className="flex items-center gap-3">
            <span
              className={`rounded-full px-3 py-2 text-xs font-semibold ${
                loading
                  ? "bg-blue-50 text-blue-700"
                  : error
                    ? "bg-red-50 text-red-700"
                    : "bg-green-50 text-green-700"
              }`}
            >
              ●{" "}
              {loading
                ? "Connecting..."
                : error
                  ? "Connection Issue"
                  : "Sepolia Connected"}
            </span>

            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-teal-100 font-bold text-teal-800">
              AD
            </div>
          </div>
        </header>

        <div className="space-y-8 p-5 md:p-8">
          {/* Welcome Section */}
          <section className="flex flex-wrap items-center justify-between gap-5">
            <div>
              <p className="text-sm font-medium text-teal-700">
                WELCOME TO BLOCKCHAIN-BASED SUPPLY CHAIN TRACKING SYSTEM
              </p>
              <h3 className="mt-2 text-2xl font-bold text-slate-900 md:text-3xl">
                Supply Chain Overview
              </h3>
              <p className="mt-2 text-sm text-slate-500">
                Monitor products, track shipments and verify product history.
              </p>
              {data && (
                <p className="mt-2 text-xs text-slate-400">
                  Latest blockchain block: {data.latestBlock.toLocaleString()}
                </p>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                onClick={() => setRefreshKey((key) => key + 1)}
                disabled={loading}
                className="rounded-lg border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {loading ? "Refreshing..." : "↻ Refresh Data"}
              </button>

              <Link
                href="/shipments"
                className="rounded-lg bg-teal-700 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-teal-800"
              >
                View Shipments →
              </Link>
            </div>
          </section>

          {/* MetaMask Wallet Connection */}
          <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="mb-5">
              <h4 className="font-bold text-slate-900">
                Connect Your Wallet
              </h4>
              <p className="mt-1 text-sm text-slate-500">
                Connect your personal MetaMask wallet to interact with
                the Blockchain-Based Supply Chain Tracking System on
                the Ethereum Sepolia network.
              </p>
            </div>

            <WalletConnect />
          </section>

          {/* Blockchain Loading / Error Notice */}
          {loading && (
            <div className="rounded-lg border border-blue-200 bg-blue-50 px-4 py-3 text-sm text-blue-800">
              Connecting to Ethereum Sepolia and retrieving live blockchain
              records. This may take a little while.
            </div>
          )}

          {error && (
            <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
              <strong>Unable to retrieve blockchain data:</strong> {error}
              <p className="mt-2">
                Check your Sepolia RPC configuration and try refreshing.
              </p>
            </div>
          )}

          {/* Live Statistics */}
          <section className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
            {stats.map((stat) => (
              <div
                key={stat.label}
                className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
              >
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium text-slate-500">
                    {stat.label}
                  </p>
                  <span
                    className={`flex h-10 w-10 items-center justify-center rounded-xl text-xl font-bold ${stat.color}`}
                  >
                    {stat.icon}
                  </span>
                </div>

                <h4 className="mt-5 text-3xl font-bold text-slate-900">
                  {loading ? "…" : stat.value.toLocaleString()}
                </h4>

                <p className="mt-2 text-xs font-medium text-teal-700">
                  {stat.description}
                </p>
              </div>
            ))}
          </section>

          {/* Activity and Blockchain Sections */}
          <section className="grid grid-cols-1 gap-6 xl:grid-cols-3">
            <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm xl:col-span-2">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h4 className="font-bold text-slate-900">
                    Recent Supply Chain Activity
                  </h4>
                  <p className="mt-1 text-xs text-slate-500">
                    Latest activity retrieved from the blockchain
                  </p>
                </div>

                <Link
                  href="/batches"
                  className="text-sm font-semibold text-teal-700 hover:text-teal-900"
                >
                  View records →
                </Link>
              </div>

              <div className="mt-6 space-y-5">
                {loading && (
                  <p className="text-sm text-slate-500">
                    Loading blockchain activity...
                  </p>
                )}

                {!loading && !error && data?.activities.length === 0 && (
                  <p className="text-sm text-slate-500">
                    No on-chain activity found yet.
                  </p>
                )}

                {!loading &&
                  data?.activities.map((activity, index) => (
                    <div
                      key={`${activity.transactionHash}-${index}`}
                      className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4 last:border-0 last:pb-0"
                    >
                      <div className="flex items-start gap-3">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-slate-100 text-sm text-teal-700">
                          ◈
                        </div>

                        <div>
                          <p className="text-sm font-semibold text-slate-800">
                            {activity.title}
                          </p>
                          <p className="mt-1 text-xs text-slate-500">
                            {activity.detail}
                          </p>
                          <p className="mt-1 text-xs text-slate-400">
                            {activity.time}
                          </p>
                          <a
                            href={`https://sepolia.etherscan.io/tx/${activity.transactionHash}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="mt-1 inline-block text-xs font-medium text-teal-700 hover:underline"
                          >
                            View transaction ↗
                          </a>
                        </div>
                      </div>

                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${getStatusColor(activity.status)}`}
                      >
                        {activity.status}
                      </span>
                    </div>
                  ))}
              </div>
            </div>

            {/* Blockchain Network */}
            <div className="rounded-xl bg-[#101c2c] p-6 text-white shadow-sm">
              <div className="flex items-center justify-between">
                <h4 className="font-bold">Blockchain Network</h4>
                <span
                  className={`h-2.5 w-2.5 rounded-full ${
                    error
                      ? "bg-red-400"
                      : loading
                        ? "bg-yellow-400"
                        : "bg-green-400"
                  }`}
                />
              </div>

              <p className="mt-2 text-sm text-slate-400">
                Network configuration
              </p>

              <div className="mt-7 space-y-5">
                <div>
                  <p className="text-xs text-slate-400">Network</p>
                  <p className="mt-1 font-semibold">Ethereum Sepolia</p>
                </div>

                <div>
                  <p className="text-xs text-slate-400">Smart Contract</p>
                  <p className="mt-1 break-all text-sm font-medium text-teal-300">
                    {CONTRACT_ADDRESS}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-slate-400">Verification</p>
                  <p className="mt-1 text-sm font-semibold text-green-400">
                    Contract deployed
                  </p>
                </div>

                <div>
                  <p className="text-xs text-slate-400">Connection</p>
                  <p className="mt-1 text-sm font-semibold">
                    {loading
                      ? "Retrieving records..."
                      : error
                        ? "Check RPC connection"
                        : "Read-only connection active"}
                  </p>
                </div>
              </div>

              <a
                href={`https://sepolia.etherscan.io/address/${CONTRACT_ADDRESS}`}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-7 block rounded-lg border border-white/20 px-4 py-3 text-center text-sm font-semibold transition hover:bg-white/10"
              >
                View on Etherscan ↗
              </a>
            </div>
          </section>

          {/* Recent Blockchain Batch Records */}
          <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-3 p-6">
              <div>
                <h4 className="font-bold text-slate-900">
                  Recent Batch Records
                </h4>
                <p className="mt-1 text-xs text-slate-500">
                  Actual batch records stored on Ethereum Sepolia
                </p>
              </div>

              <Link
                href="/batches"
                className="text-sm font-semibold text-teal-700 hover:text-teal-900"
              >
                View all batches →
              </Link>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[650px] text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                  <tr>
                    <th className="px-6 py-4 font-semibold">Batch ID</th>
                    <th className="px-6 py-4 font-semibold">Product</th>
                    <th className="px-6 py-4 font-semibold">Batch Code</th>
                    <th className="px-6 py-4 font-semibold">Current Location</th>
                    <th className="px-6 py-4 font-semibold">Status</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {loading && (
                    <tr>
                      <td
                        colSpan={5}
                        className="px-6 py-8 text-center text-slate-500"
                      >
                        Retrieving batch records from the blockchain...
                      </td>
                    </tr>
                  )}

                  {!loading && !error && batches.length === 0 && (
                    <tr>
                      <td
                        colSpan={5}
                        className="px-6 py-8 text-center text-slate-500"
                      >
                        No batch records have been registered yet.
                      </td>
                    </tr>
                  )}

                  {!loading &&
                    batches.map((batch) => (
                      <tr
                        key={batch.batchId}
                        className="hover:bg-slate-50"
                      >
                        <td className="px-6 py-4 font-medium text-teal-700">
                          #{batch.batchId}
                        </td>

                        <td className="px-6 py-4 font-medium text-slate-800">
                          {batch.productName}
                        </td>

                        <td className="px-6 py-4 text-slate-600">
                          {batch.batchCode}
                        </td>

                        <td className="px-6 py-4 text-slate-600">
                          {batch.location}
                        </td>

                        <td className="px-6 py-4">
                          <span
                            className={`rounded-full px-3 py-1 text-xs font-semibold ${getStatusColor(STATUS_NAMES[batch.status] ?? "Unknown")}`}
                          >
                            {STATUS_NAMES[batch.status] ?? "Unknown"}
                          </span>
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* Footer */}
          <footer className="flex flex-wrap justify-between gap-3 border-t border-slate-200 pt-6 text-xs text-slate-500">
            <p>© 2026 TraceChain. All rights reserved.</p>
            <p>
              Powered by Techcrush Cohort 9 Web3 Bootcamp | Group 6
            </p>
          </footer>
        </div>
      </main>
    </div>
  );
}

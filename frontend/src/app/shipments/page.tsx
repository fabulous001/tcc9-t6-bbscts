
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  MapPin,
  Package,
  RefreshCw,
  Search,
  Truck,
  X,
  CheckCircle2,
} from "lucide-react";

import {
  getDashboardData,
  STATUS_NAMES,
  type DashboardBatch,
} from "@/lib/dashboard-data";

type ShipmentStatus = string;

function formatDate(timestamp: number) {
  if (!timestamp) return "Not recorded";

  return new Date(timestamp * 1000).toLocaleDateString();
}

function statusStyle(status: ShipmentStatus) {
  switch (status) {
    case "Delivered":
      return "bg-emerald-50 text-emerald-700";
    case "In Transit":
      return "bg-blue-50 text-blue-700";
    case "At Supplier":
    case "At Distributor":
    case "At Retailer":
      return "bg-amber-50 text-amber-700";
    default:
      return "bg-slate-100 text-slate-700";
  }
}

export default function ShipmentsPage() {
  const [batches, setBatches] = useState<DashboardBatch[]>([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [selectedBatch, setSelectedBatch] =
    useState<DashboardBatch | null>(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadBatches = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getDashboardData();

      setBatches(data.batches);
    } catch (err) {
      console.error("Failed to load blockchain batches:", err);

      setError(
        err instanceof Error
          ? err.message
          : "Unable to retrieve batch records from the blockchain."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadBatches();
  }, [loadBatches]);

  const filteredBatches = useMemo(() => {
    return batches.filter((batch) => {
      const status =
        STATUS_NAMES[batch.status] ?? "Unknown";

      const matchesSearch = [
        batch.batchId,
        batch.productName,
        batch.batchCode,
        batch.location,
        batch.currentOwner,
      ]
        .join(" ")
        .toLowerCase()
        .includes(search.toLowerCase());

      const matchesStatus =
        statusFilter === "All" ||
        status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [batches, search, statusFilter]);

  const counts = useMemo(() => {
    return {
      total: batches.length,
      registered: batches.filter(
        (batch) => batch.status === 0
      ).length,
      transit: batches.filter(
        (batch) => batch.status === 2
      ).length,
      delivered: batches.filter(
        (batch) => batch.status === 5
      ).length,
    };
  }, [batches]);

  const stats = [
    {
      label: "Total Batches",
      value: counts.total,
      icon: Package,
      color: "text-slate-700",
      bg: "bg-slate-100",
    },
    {
      label: "Registered",
      value: counts.registered,
      icon: CalendarDays,
      color: "text-amber-700",
      bg: "bg-amber-50",
    },
    {
      label: "In Transit",
      value: counts.transit,
      icon: Truck,
      color: "text-blue-700",
      bg: "bg-blue-50",
    },
    {
      label: "Delivered",
      value: counts.delivered,
      icon: CheckCircle2,
      color: "text-emerald-700",
      bg: "bg-emerald-50",
    },
  ];

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-8 sm:px-6 lg:px-10">
      <div className="mx-auto max-w-7xl">
        <Link
          href="/"
          className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-teal-700"
        >
          <ArrowLeft size={16} />
          Back to Dashboard
        </Link>

        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="mb-2 text-sm font-semibold uppercase tracking-wider text-teal-700">
              Supply Chain Management
            </p>

            <h1 className="text-3xl font-bold tracking-tight text-slate-900">
              Shipments
            </h1>

            <p className="mt-2 text-sm text-slate-500">
              Monitor product batches and their movement across the supply chain.
            </p>
          </div>

          <button
            onClick={loadBatches}
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-teal-200 bg-white px-4 py-3 text-sm font-semibold text-teal-700 transition hover:bg-teal-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <RefreshCw
              size={17}
              className={loading ? "animate-spin" : ""}
            />
            Refresh Data
          </button>
        </div>

        <div className="mb-6 flex items-center gap-2 rounded-xl border border-emerald-100 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          <CheckCircle2 size={18} />
          Connected to Ethereum Sepolia blockchain
        </div>

        <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {stats.map((stat) => {
            const Icon = stat.icon;

            return (
              <div
                key={stat.label}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
              >
                <div className="flex items-center justify-between">
                  <p className="text-sm text-slate-500">
                    {stat.label}
                  </p>

                  <div className={`rounded-xl p-2 ${stat.bg}`}>
                    <Icon size={19} className={stat.color} />
                  </div>
                </div>

                <p className="mt-4 text-3xl font-bold text-slate-900">
                  {stat.value}
                </p>
              </div>
            );
          })}
        </div>

        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex flex-col gap-4 border-b border-slate-100 p-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Blockchain Batch Records
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Actual product batches retrieved from Ethereum Sepolia.
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              <div className="relative">
                <Search
                  size={17}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                />

                <input
                  value={search}
                  onChange={(event) =>
                    setSearch(event.target.value)
                  }
                  placeholder="Search batches..."
                  className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-3 text-sm outline-none focus:border-teal-600 sm:w-64"
                />
              </div>

              <select
                value={statusFilter}
                onChange={(event) =>
                  setStatusFilter(event.target.value)
                }
                className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-teal-600"
              >
                <option value="All">All Statuses</option>

                {STATUS_NAMES.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {error && (
            <div className="m-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
              <strong>Blockchain connection error:</strong>
              <p className="mt-1">{error}</p>
              <button
                onClick={loadBatches}
                className="mt-3 font-semibold underline"
              >
                Try again
              </button>
            </div>
          )}

          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-5 py-4">Batch ID</th>
                  <th className="px-5 py-4">Product / Batch Code</th>
                  <th className="px-5 py-4">Current Location</th>
                  <th className="px-5 py-4">Registration Date</th>
                  <th className="px-5 py-4">Status</th>
                  <th className="px-5 py-4">Action</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {loading ? (
                  <tr>
                    <td
                      colSpan={6}
                      className="px-5 py-12 text-center text-slate-500"
                    >
                      <RefreshCw
                        size={20}
                        className="mx-auto mb-3 animate-spin text-teal-700"
                      />
                      Retrieving batch records from Sepolia...
                    </td>
                  </tr>
                ) : (
                  <>
                    {filteredBatches.map((batch) => {
                      const status =
                        STATUS_NAMES[batch.status] ?? "Unknown";

                      return (
                        <tr
                          key={batch.batchId}
                          className="transition hover:bg-slate-50"
                        >
                          <td className="px-5 py-4 font-semibold text-teal-700">
                            #{batch.batchId}
                          </td>

                          <td className="px-5 py-4">
                            <p className="font-medium text-slate-800">
                              {batch.productName}
                            </p>

                            <p className="mt-1 text-xs text-slate-400">
                              {batch.batchCode}
                            </p>
                          </td>

                          <td className="px-5 py-4">
                            <div className="flex items-center gap-2 text-slate-600">
                              <MapPin
                                size={15}
                                className="shrink-0 text-slate-400"
                              />
                              {batch.location}
                            </div>
                          </td>

                          <td className="px-5 py-4 text-slate-600">
                            {formatDate(batch.createdAt)}
                          </td>

                          <td className="px-5 py-4">
                            <span
                              className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${statusStyle(status)}`}
                            >
                              {status}
                            </span>
                          </td>

                          <td className="px-5 py-4">
                            <button
                              onClick={() =>
                                setSelectedBatch(batch)
                              }
                              className="font-semibold text-teal-700 hover:text-teal-900"
                            >
                              View details
                            </button>
                          </td>
                        </tr>
                      );
                    })}

                    {filteredBatches.length === 0 && (
                      <tr>
                        <td
                          colSpan={6}
                          className="px-5 py-12 text-center text-slate-500"
                        >
                          {error
                            ? "Batch records could not be loaded."
                            : "No blockchain batches match your search."}
                        </td>
                      </tr>
                    )}
                  </>
                )}
              </tbody>
            </table>
          </div>

          <div className="border-t border-slate-100 px-5 py-4 text-sm text-slate-500">
            Showing {loading ? "..." : filteredBatches.length} of{" "}
            {loading ? "..." : batches.length} blockchain batches
          </div>
        </section>

        <p className="mt-5 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm leading-6 text-emerald-800">
          <strong>Blockchain data:</strong> These records are retrieved
          directly from the deployed SupplyChain smart contract on
          Ethereum Sepolia. Batch status and location reflect the
          recorded blockchain information.
        </p>
      </div>

      {selectedBatch && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4"
          onClick={() => setSelectedBatch(null)}
        >
          <div
            className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="mb-6 flex items-start justify-between">
              <div>
                <p className="text-sm font-semibold text-teal-700">
                  Blockchain Batch Information
                </p>

                <h2 className="mt-1 text-xl font-bold text-slate-900">
                  Batch #{selectedBatch.batchId}
                </h2>
              </div>

              <button
                onClick={() => setSelectedBatch(null)}
                aria-label="Close batch details"
                className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X size={20} />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <p className="text-xs text-slate-400">Product</p>
                <p className="mt-1 font-semibold text-slate-800">
                  {selectedBatch.productName}
                </p>
              </div>

              <div>
                <p className="text-xs text-slate-400">Batch Code</p>
                <p className="mt-1 font-medium text-slate-800">
                  {selectedBatch.batchCode}
                </p>
              </div>

              <div>
                <p className="text-xs text-slate-400">Current Location</p>
                <p className="mt-1 font-medium text-slate-800">
                  {selectedBatch.location}
                </p>
              </div>

              <div>
                <p className="text-xs text-slate-400">Current Owner</p>
                <p className="mt-1 break-all font-medium text-slate-800">
                  {selectedBatch.currentOwner}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-xs text-slate-400">Registration Date</p>
                  <p className="mt-1 font-medium text-slate-800">
                    {formatDate(selectedBatch.createdAt)}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-slate-400">Last Updated</p>
                  <p className="mt-1 font-medium text-slate-800">
                    {formatDate(selectedBatch.updatedAt)}
                  </p>
                </div>
              </div>

              <div>
                <p className="text-xs text-slate-400">Current Status</p>

                <span
                  className={`mt-2 inline-flex rounded-full px-3 py-1 text-xs font-semibold ${statusStyle(
                    STATUS_NAMES[selectedBatch.status] ?? "Unknown"
                  )}`}
                >
                  {STATUS_NAMES[selectedBatch.status] ?? "Unknown"}
                </span>
              </div>
            </div>

            <a
              href="https://sepolia.etherscan.io/address/0x5bC73B29410a8Fb73E7cB00f5c149319ECAA8934"
              target="_blank"
              rel="noopener noreferrer"
              className="mt-6 block rounded-xl border border-teal-200 px-4 py-3 text-center text-sm font-semibold text-teal-700 hover:bg-teal-50"
            >
              View Smart Contract on Etherscan
              <ArrowRight size={15} className="ml-2 inline" />
            </a>

            <button
              onClick={() => setSelectedBatch(null)}
              className="mt-3 w-full rounded-xl bg-teal-700 px-4 py-3 text-sm font-semibold text-white hover:bg-teal-800"
            >
              Close Details
            </button>
          </div>
        </div>
      )}
    </main>
  );
}

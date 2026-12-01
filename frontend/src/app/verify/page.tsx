
"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock,
  Factory,
  MapPin,
  Package,
  Search,
  ShieldCheck,
  Truck,
  XCircle,
  Loader2,
  ExternalLink,
} from "lucide-react";
import { getSupplyChainContract } from "@/lib/contract-client";

const STATUS_NAMES = [
  "Registered",
  "At Supplier",
  "In Transit",
  "At Distributor",
  "At Retailer",
  "Delivered",
];

type TrackingEvent = {
  status: number;
  location: string;
  notes: string;
  recordedBy: string;
  timestamp: string;
};

type BatchRecord = {
  batchId: string;
  productId: string;
  code: string;
  owner: string;
  status: number;
  createdAt: string;
  events: TrackingEvent[];
};

function getStatusName(status: number) {
  return STATUS_NAMES[status] ?? "Unknown Status";
}

function getStatusIcon(status: number) {
  if (status === 0) return Factory;
  if (status === 2) return Truck;
  return Package;
}

function formatDate(timestamp: string) {
  if (!timestamp || timestamp === "0") return "Not available";

  return new Date(Number(timestamp) * 1000).toLocaleString();
}

export default function VerifyPage() {
  const [code, setCode] = useState("");
  const [result, setResult] = useState<BatchRecord | null>(null);
  const [searched, setSearched] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleVerify(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const enteredCode = code.trim();

    if (!enteredCode) return;

    setLoading(true);
    setSearched(false);
    setResult(null);
    setError("");

    try {
      const contract = await getSupplyChainContract();

      const batch = await contract.getBatchByCode(enteredCode);

      if (!batch.exists) {
        throw new Error("Batch not found.");
      }

      const history = await contract.getBatchHistory(batch.batchId);

      const events: TrackingEvent[] = history.map(
        (item: {
          status: bigint;
          location: string;
          notes: string;
          recordedBy: string;
          timestamp: bigint;
        }) => ({
          status: Number(item.status),
          location: item.location,
          notes: item.notes,
          recordedBy: item.recordedBy,
          timestamp: item.timestamp.toString(),
        })
      );

      setResult({
        batchId: batch.batchId.toString(),
        productId: batch.productId.toString(),
        code: batch.batchCode,
        owner: batch.currentOwner,
        status: Number(batch.status),
        createdAt: batch.createdAt.toString(),
        events,
      });

      setSearched(true);
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Unable to verify this batch.";

      if (
        message.toLowerCase().includes("batch not found") ||
        message.toLowerCase().includes("missing revert data") ||
        message.toLowerCase().includes("execution reverted")
      ) {
        setError("No matching batch was found on the Sepolia blockchain.");
      } else {
        setError(message);
      }

      setSearched(true);
    } finally {
      setLoading(false);
    }
  }

  function handleReset() {
    setCode("");
    setResult(null);
    setSearched(false);
    setError("");
  }

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-8 sm:px-6 lg:px-10">
      <div className="mx-auto max-w-5xl">
        <Link
          href="/"
          className="mb-8 inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-teal-700"
        >
          <ArrowLeft size={16} />
          Back to Dashboard
        </Link>

        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-teal-100">
            <ShieldCheck size={34} className="text-teal-700" />
          </div>

          <p className="mb-2 text-sm font-semibold uppercase tracking-widest text-teal-700">
            Blockchain Product Authentication
          </p>

          <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            Verify Your Product
          </h1>

          <p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-slate-500">
            Enter a product batch code to retrieve its registered
            information and tracking history directly from Ethereum Sepolia.
          </p>
        </div>

        <section className="mx-auto max-w-2xl rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <div className="mb-5 flex items-center gap-3">
            <div className="rounded-xl bg-slate-100 p-3">
              <Search size={22} className="text-slate-700" />
            </div>

            <div>
              <h2 className="font-bold text-slate-900">
                Enter Batch Code
              </h2>
              <p className="text-xs text-slate-500">
                Enter the exact code registered on the blockchain.
              </p>
            </div>
          </div>

          <form onSubmit={handleVerify}>
            <label
              htmlFor="batchCode"
              className="mb-2 block text-sm font-medium text-slate-700"
            >
              Product or Batch Identification Code
            </label>

            <input
              id="batchCode"
              value={code}
              onChange={(event) => setCode(event.target.value)}
              placeholder="Enter your batch code"
              required
              disabled={loading}
              className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-teal-600 focus:ring-2 focus:ring-teal-100"
            />

            <button
              type="submit"
              disabled={loading}
              className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-teal-700 px-5 py-3 font-semibold text-white transition hover:bg-teal-800 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? (
                <>
                  <Loader2 size={18} className="animate-spin" />
                  Checking Blockchain...
                </>
              ) : (
                <>
                  <ShieldCheck size={18} />
                  Verify Product
                </>
              )}
            </button>
          </form>

          <p className="mt-4 text-xs leading-5 text-slate-400">
            Network: Ethereum Sepolia. Batch verification uses the deployed
            TraceChain smart contract.
          </p>
        </section>

        {searched && error && (
          <div className="mx-auto mt-6 max-w-2xl rounded-2xl border border-red-200 bg-red-50 p-5">
            <div className="flex items-start gap-3">
              <XCircle size={22} className="mt-0.5 shrink-0 text-red-600" />
              <div>
                <h3 className="font-bold text-red-800">
                  Verification unsuccessful
                </h3>
                <p className="mt-1 break-words text-sm text-red-700">
                  {error}
                </p>
              </div>
            </div>
          </div>
        )}

        {result && (
          <section className="mt-8 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="flex flex-col gap-4 border-b border-emerald-100 bg-emerald-50 p-5 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-3">
                <CheckCircle2 size={30} className="text-emerald-600" />
                <div>
                  <h2 className="font-bold text-emerald-900">
                    Blockchain Record Found
                  </h2>
                  <p className="text-xs text-emerald-700">
                    Batch successfully retrieved from Ethereum Sepolia.
                  </p>
                </div>
              </div>

              <span className="w-fit rounded-full bg-white px-3 py-1 text-xs font-semibold text-emerald-700">
                {getStatusName(result.status)}
              </span>
            </div>

            <div className="p-5 sm:p-7">
              <div className="mb-7">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Blockchain Batch Information
                </p>

                <h3 className="mt-2 text-2xl font-bold text-slate-900">
                  Batch #{result.batchId}
                </h3>

                <p className="mt-1 text-sm text-teal-700">
                  {result.code}
                </p>
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <p className="text-xs text-slate-400">Batch ID</p>
                  <p className="mt-1 font-medium text-slate-800">
                    {result.batchId}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-slate-400">Product ID</p>
                  <p className="mt-1 font-medium text-slate-800">
                    {result.productId}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-slate-400">Current Owner</p>
                  <p className="mt-1 break-all font-medium text-slate-800">
                    {result.owner}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-slate-400">Current Status</p>
                  <p className="mt-1 font-medium text-slate-800">
                    {getStatusName(result.status)}
                  </p>
                </div>

                <div className="sm:col-span-2">
                  <p className="text-xs text-slate-400">Date Registered</p>
                  <p className="mt-1 font-medium text-slate-800">
                    {formatDate(result.createdAt)}
                  </p>
                </div>
              </div>

              <div className="my-8 border-t border-slate-100" />

              <div className="mb-5">
                <h3 className="text-lg font-bold text-slate-900">
                  Supply Chain History
                </h3>
                <p className="mt-1 text-sm text-slate-500">
                  Tracking events retrieved from the blockchain.
                </p>
              </div>

              {result.events.length === 0 ? (
                <p className="rounded-xl bg-slate-50 p-4 text-sm text-slate-500">
                  No tracking events have been recorded for this batch yet.
                </p>
              ) : (
                <div className="space-y-6">
                  {result.events.map((item, index) => {
                    const Icon = getStatusIcon(item.status);

                    return (
                      <div key={`${item.timestamp}-${index}`} className="flex gap-4">
                        <div className="flex flex-col items-center">
                          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-teal-50 text-teal-700">
                            <Icon size={20} />
                          </div>

                          {index !== result.events.length - 1 && (
                            <div className="mt-2 min-h-8 w-px flex-1 bg-slate-200" />
                          )}
                        </div>

                        <div className="min-w-0 flex-1 pb-2">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <h4 className="font-semibold text-slate-900">
                              {getStatusName(item.status)}
                            </h4>
                            <span className="text-xs text-slate-400">
                              {formatDate(item.timestamp)}
                            </span>
                          </div>

                          <p className="mt-1 text-sm text-slate-600">
                            {item.notes || "No additional notes recorded."}
                          </p>

                          <p className="mt-2 flex items-center gap-1 text-xs text-slate-400">
                            <MapPin size={13} />
                            {item.location || "Location not provided"}
                          </p>

                          <p className="mt-2 break-all text-xs text-slate-400">
                            Recorded by: {item.recordedBy}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              <div className="mt-7 rounded-xl border border-amber-200 bg-amber-50 p-4">
                <p className="text-sm leading-6 text-amber-800">
                  <strong>Important:</strong> This information is retrieved
                  from the TraceChain smart contract. A valid blockchain
                  record confirms that a matching batch record exists; it
                  does not independently prove that the physical product
                  or its label is genuine.
                </p>
              </div>

              <a
                href={`https://sepolia.etherscan.io/address/0x5bC73B29410a8Fb73E7cB00f5c149319ECAA8934`}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-5 flex items-center justify-center gap-2 text-sm font-medium text-teal-700 hover:text-teal-900"
              >
                View Smart Contract on Etherscan
                <ExternalLink size={15} />
              </a>

              <button
                onClick={handleReset}
                className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
              >
                Verify Another Product
                <ArrowRight size={16} />
              </button>
            </div>
          </section>
        )}

        <div className="mt-8 flex items-center justify-center gap-2 text-xs text-slate-400">
          <Clock size={14} />
          TraceChain Blockchain Verification
        </div>
      </div>
    </main>
  );
}

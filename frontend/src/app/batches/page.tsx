
"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowUpRight,
  Boxes,
  ChevronDown,
  Clock3,
  Eye,
  Factory,
  Filter,
  MapPin,
  Package,
  Search,
  Truck,
} from "lucide-react";

type Batch = {
  id: string;
  code: string;
  product: string;
  manufacturer: string;
  quantity: string;
  location: string;
  destination: string;
  date: string;
  status: "Manufacturing" | "In Transit" | "Delivered" | "Processing";
};

const sampleBatches: Batch[] = [
  {
    id: "1",
    code: "RICE-BATCH-001",
    product: "Premium Rice",
    manufacturer: "Golden Farms Ltd.",
    quantity: "500 bags",
    location: "Lagos",
    destination: "Abuja",
    date: "Nov 20, 2026",
    status: "In Transit",
  },
  {
    id: "2",
    code: "OIL-BATCH-018",
    product: "Vegetable Oil",
    manufacturer: "Fresh Harvest Industries",
    quantity: "300 cartons",
    location: "Abuja",
    destination: "Ibadan",
    date: "Nov 19, 2026",
    status: "Delivered",
  },
  {
    id: "3",
    code: "SUG-BATCH-024",
    product: "Refined Sugar",
    manufacturer: "SweetLife Manufacturing",
    quantity: "200 bags",
    location: "Ibadan",
    destination: "Lagos",
    date: "Nov 18, 2026",
    status: "Manufacturing",
  },
  {
    id: "4",
    code: "COCOA-BATCH-012",
    product: "Organic Cocoa",
    manufacturer: "Green Valley Farms",
    quantity: "150 bags",
    location: "Osun",
    destination: "Lagos",
    date: "Nov 16, 2026",
    status: "Processing",
  },
  {
    id: "5",
    code: "WAT-BATCH-009",
    product: "Bottled Water",
    manufacturer: "ClearSpring Nigeria",
    quantity: "400 cartons",
    location: "Ogun",
    destination: "Lagos",
    date: "Nov 14, 2026",
    status: "Delivered",
  },
];

const statusStyles: Record<Batch["status"], string> = {
  Manufacturing: "bg-blue-50 text-blue-700",
  "In Transit": "bg-amber-50 text-amber-700",
  Delivered: "bg-emerald-50 text-emerald-700",
  Processing: "bg-purple-50 text-purple-700",
};

export default function BatchesPage() {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("All Stages");
  const [selectedBatch, setSelectedBatch] = useState<Batch | null>(null);

  const filteredBatches = useMemo(() => {
    return sampleBatches.filter((batch) => {
      const searchText = [
        batch.code,
        batch.product,
        batch.manufacturer,
        batch.location,
        batch.destination,
      ]
        .join(" ")
        .toLowerCase();

      const matchesSearch = searchText.includes(search.toLowerCase());
      const matchesStatus = status === "All Stages" || batch.status === status;

      return matchesSearch && matchesStatus;
    });
  }, [search, status]);

  const manufacturingCount = sampleBatches.filter(
    (batch) => batch.status === "Manufacturing"
  ).length;

  const transitCount = sampleBatches.filter(
    (batch) => batch.status === "In Transit"
  ).length;

  const deliveredCount = sampleBatches.filter(
    (batch) => batch.status === "Delivered"
  ).length;

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-6 sm:px-6 lg:px-10">
      <div className="mx-auto max-w-7xl">
        <Link
          href="/"
          className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-slate-500 transition hover:text-teal-700"
        >
          <ArrowLeft size={16} />
          Back to Dashboard
        </Link>

        <div className="mb-8">
          <div className="mb-2 flex items-center gap-2 text-sm font-medium text-teal-700">
            <Boxes size={17} />
            Supply Chain Management
          </div>

          <h1 className="text-3xl font-bold tracking-tight text-slate-900">
            Batch Tracking
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Monitor product batches and follow their movement through the
            supply chain.
          </p>
        </div>

        <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-sm text-slate-500">Total Batches</p>
              <Boxes className="text-teal-700" size={21} />
            </div>
            <p className="mt-4 text-3xl font-bold text-slate-900">346</p>
            <p className="mt-1 text-xs text-slate-400">Sample dashboard figure</p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-sm text-slate-500">Manufacturing</p>
              <Factory className="text-blue-700" size={21} />
            </div>
            <p className="mt-4 text-3xl font-bold text-slate-900">
              {manufacturingCount}
            </p>
            <p className="mt-1 text-xs text-slate-400">Demo batches</p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-sm text-slate-500">In Transit</p>
              <Truck className="text-amber-600" size={21} />
            </div>
            <p className="mt-4 text-3xl font-bold text-slate-900">
              {transitCount}
            </p>
            <p className="mt-1 text-xs text-slate-400">Demo batches</p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-sm text-slate-500">Delivered</p>
              <MapPin className="text-emerald-700" size={21} />
            </div>
            <p className="mt-4 text-3xl font-bold text-slate-900">
              {deliveredCount}
            </p>
            <p className="mt-1 text-xs text-slate-400">Demo batches</p>
          </div>
        </div>

        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-100 p-5">
            <h2 className="font-semibold text-slate-900">
              Registered Product Batches
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Search and monitor the sample batches displayed below.
            </p>
          </div>

          <div className="flex flex-col gap-3 border-b border-slate-100 p-5 sm:flex-row">
            <div className="relative flex-1">
              <Search
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search batch code, product or manufacturer..."
                className="w-full rounded-xl border border-slate-200 py-3 pl-10 pr-4 text-sm outline-none transition placeholder:text-slate-400 focus:border-teal-600 focus:ring-2 focus:ring-teal-100"
              />
            </div>

            <div className="relative sm:w-60">
              <Filter
                size={16}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <select
                value={status}
                onChange={(event) => setStatus(event.target.value)}
                className="w-full appearance-none rounded-xl border border-slate-200 bg-white py-3 pl-10 pr-10 text-sm outline-none transition focus:border-teal-600 focus:ring-2 focus:ring-teal-100"
              >
                <option>All Stages</option>
                <option>Manufacturing</option>
                <option>Processing</option>
                <option>In Transit</option>
                <option>Delivered</option>
              </select>
              <ChevronDown
                size={16}
                className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px] text-left">
              <thead className="bg-slate-50">
                <tr className="text-xs uppercase tracking-wider text-slate-500">
                  <th className="px-6 py-4 font-semibold">Batch</th>
                  <th className="px-6 py-4 font-semibold">Product</th>
                  <th className="px-6 py-4 font-semibold">Manufacturer</th>
                  <th className="px-6 py-4 font-semibold">Quantity</th>
                  <th className="px-6 py-4 font-semibold">Route</th>
                  <th className="px-6 py-4 font-semibold">Date</th>
                  <th className="px-6 py-4 font-semibold">Current Stage</th>
                  <th className="px-6 py-4 text-right font-semibold">Action</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {filteredBatches.map((batch) => (
                  <tr
                    key={batch.id}
                    className="transition hover:bg-slate-50/70"
                  >
                    <td className="px-6 py-4 text-sm font-semibold text-slate-800">
                      {batch.code}
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-600">
                      {batch.product}
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-600">
                      {batch.manufacturer}
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-600">
                      {batch.quantity}
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-600">
                      {batch.location} → {batch.destination}
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-500">
                      {batch.date}
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${statusStyles[batch.status]}`}
                      >
                        {batch.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button
                        type="button"
                        onClick={() => setSelectedBatch(batch)}
                        className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-semibold text-teal-700 transition hover:bg-teal-50"
                      >
                        <Eye size={16} />
                        View
                        <ArrowUpRight size={14} />
                      </button>
                    </td>
                  </tr>
                ))}

                {filteredBatches.length === 0 && (
                  <tr>
                    <td
                      colSpan={8}
                      className="px-6 py-16 text-center text-sm text-slate-500"
                    >
                      No batches match your search. Try a different search or
                      stage.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <div className="border-t border-slate-100 px-5 py-4 text-xs text-slate-500">
            Showing {filteredBatches.length} of {sampleBatches.length} demo
            batches.
          </div>
        </section>

        {selectedBatch && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4"
            onClick={() => setSelectedBatch(null)}
          >
            <div
              role="dialog"
              aria-modal="true"
              aria-labelledby="batch-dialog-title"
              className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl"
              onClick={(event) => event.stopPropagation()}
            >
              <div className="mb-5 flex items-start justify-between gap-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-teal-700">
                    Batch Details
                  </p>
                  <h2
                    id="batch-dialog-title"
                    className="mt-1 text-xl font-bold text-slate-900"
                  >
                    {selectedBatch.code}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedBatch(null)}
                  className="rounded-lg px-3 py-1 text-slate-500 hover:bg-slate-100"
                  aria-label="Close batch details"
                >
                  ✕
                </button>
              </div>

              <div className="space-y-4">
                {[
                  ["Product", selectedBatch.product],
                  ["Manufacturer", selectedBatch.manufacturer],
                  ["Quantity", selectedBatch.quantity],
                  ["Current Location", selectedBatch.location],
                  ["Destination", selectedBatch.destination],
                  ["Registration Date", selectedBatch.date],
                ].map(([label, value]) => (
                  <div
                    key={label}
                    className="flex justify-between gap-4 border-b border-slate-100 pb-3 text-sm"
                  >
                    <span className="text-slate-500">{label}</span>
                    <span className="text-right font-medium text-slate-800">
                      {value}
                    </span>
                  </div>
                ))}

                <div className="flex items-center justify-between gap-4 pt-1">
                  <span className="text-sm text-slate-500">Current Stage</span>
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${statusStyles[selectedBatch.status]}`}
                  >
                    {selectedBatch.status}
                  </span>
                </div>
              </div>

              <div className="mt-6 flex items-center gap-2 rounded-xl bg-slate-50 p-3 text-xs leading-5 text-slate-500">
                <Clock3 size={17} className="shrink-0" />
                Detailed blockchain tracking history will be connected later.
              </div>

              <button
                type="button"
                onClick={() => setSelectedBatch(null)}
                className="mt-6 w-full rounded-xl bg-teal-700 px-5 py-3 text-sm font-semibold text-white transition hover:bg-teal-800"
              >
                Close Details
              </button>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}

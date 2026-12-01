
"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowDownToLine,
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  MapPin,
  Package,
  Search,
  Truck,
  X,
} from "lucide-react";

type ShipmentStatus =
  | "In Transit"
  | "Delivered"
  | "Pending"
  | "Delayed";

type Shipment = {
  id: string;
  product: string;
  batchCode: string;
  origin: string;
  destination: string;
  transporter: string;
  dispatchDate: string;
  expectedDate: string;
  status: ShipmentStatus;
};

const demoShipments: Shipment[] = [
  {
    id: "SHP-2026-001",
    product: "Premium Rice",
    batchCode: "RICE-BATCH-001",
    origin: "Lagos",
    destination: "Abuja",
    transporter: "Swift Logistics",
    dispatchDate: "20 Nov 2026",
    expectedDate: "27 Nov 2026",
    status: "In Transit",
  },
  {
    id: "SHP-2026-002",
    product: "Vegetable Oil",
    batchCode: "OIL-BATCH-018",
    origin: "Abuja",
    destination: "Ibadan",
    transporter: "GreenRoute Transport",
    dispatchDate: "18 Nov 2026",
    expectedDate: "22 Nov 2026",
    status: "Delivered",
  },
  {
    id: "SHP-2026-003",
    product: "Refined Sugar",
    batchCode: "SUG-BATCH-024",
    origin: "Ibadan",
    destination: "Lagos",
    transporter: "Prime Haulage",
    dispatchDate: "24 Nov 2026",
    expectedDate: "29 Nov 2026",
    status: "Pending",
  },
  {
    id: "SHP-2026-004",
    product: "Organic Cocoa",
    batchCode: "COCOA-BATCH-012",
    origin: "Osun",
    destination: "Lagos",
    transporter: "Swift Logistics",
    dispatchDate: "21 Nov 2026",
    expectedDate: "25 Nov 2026",
    status: "Delayed",
  },
  {
    id: "SHP-2026-005",
    product: "Bottled Water",
    batchCode: "WAT-BATCH-009",
    origin: "Ogun",
    destination: "Lagos",
    transporter: "ClearMove Express",
    dispatchDate: "19 Nov 2026",
    expectedDate: "23 Nov 2026",
    status: "Delivered",
  },
];

function statusStyle(status: ShipmentStatus) {
  switch (status) {
    case "Delivered":
      return "bg-emerald-50 text-emerald-700";
    case "In Transit":
      return "bg-blue-50 text-blue-700";
    case "Pending":
      return "bg-amber-50 text-amber-700";
    case "Delayed":
      return "bg-red-50 text-red-700";
  }
}

export default function ShipmentsPage() {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [selectedShipment, setSelectedShipment] =
    useState<Shipment | null>(null);

  const filteredShipments = useMemo(() => {
    return demoShipments.filter((shipment) => {
      const matchesSearch = [
        shipment.id,
        shipment.product,
        shipment.batchCode,
        shipment.origin,
        shipment.destination,
        shipment.transporter,
      ]
        .join(" ")
        .toLowerCase()
        .includes(search.toLowerCase());

      const matchesStatus =
        statusFilter === "All" ||
        shipment.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [search, statusFilter]);

  const counts = {
    total: demoShipments.length,
    transit: demoShipments.filter(
      (item) => item.status === "In Transit"
    ).length,
    delivered: demoShipments.filter(
      (item) => item.status === "Delivered"
    ).length,
    delayed: demoShipments.filter(
      (item) => item.status === "Delayed"
    ).length,
  };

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
              Monitor the movement and delivery of product batches.
            </p>
          </div>

          <div className="flex items-center gap-2 rounded-xl border border-teal-100 bg-teal-50 px-4 py-3 text-sm text-teal-800">
            <Truck size={18} />
            Shipment Tracking
          </div>
        </div>

        <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              label: "Total Shipments",
              value: counts.total,
              icon: Package,
              color: "text-slate-700",
              bg: "bg-slate-100",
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
              icon: ArrowDownToLine,
              color: "text-emerald-700",
              bg: "bg-emerald-50",
            },
            {
              label: "Delayed",
              value: counts.delayed,
              icon: CalendarDays,
              color: "text-red-700",
              bg: "bg-red-50",
            },
          ].map((stat) => {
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
                Shipment Records
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Search and inspect shipment information.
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
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search shipments..."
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
                <option value="Pending">Pending</option>
                <option value="In Transit">In Transit</option>
                <option value="Delivered">Delivered</option>
                <option value="Delayed">Delayed</option>
              </select>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[950px] text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-5 py-4">Shipment ID</th>
                  <th className="px-5 py-4">Product / Batch</th>
                  <th className="px-5 py-4">Route</th>
                  <th className="px-5 py-4">Expected Delivery</th>
                  <th className="px-5 py-4">Status</th>
                  <th className="px-5 py-4">Action</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {filteredShipments.map((shipment) => (
                  <tr
                    key={shipment.id}
                    className="transition hover:bg-slate-50"
                  >
                    <td className="px-5 py-4 font-semibold text-teal-700">
                      {shipment.id}
                    </td>

                    <td className="px-5 py-4">
                      <p className="font-medium text-slate-800">
                        {shipment.product}
                      </p>
                      <p className="mt-1 text-xs text-slate-400">
                        {shipment.batchCode}
                      </p>
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2 text-slate-600">
                        <MapPin size={15} className="text-slate-400" />
                        {shipment.origin}
                        <ArrowRight size={14} className="text-slate-400" />
                        {shipment.destination}
                      </div>
                    </td>

                    <td className="px-5 py-4 text-slate-600">
                      {shipment.expectedDate}
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${statusStyle(
                          shipment.status
                        )}`}
                      >
                        {shipment.status}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <button
                        onClick={() =>
                          setSelectedShipment(shipment)
                        }
                        className="font-semibold text-teal-700 hover:text-teal-900"
                      >
                        View details
                      </button>
                    </td>
                  </tr>
                ))}

                {filteredShipments.length === 0 && (
                  <tr>
                    <td
                      colSpan={6}
                      className="px-5 py-12 text-center text-slate-500"
                    >
                      No shipments match your search.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <div className="border-t border-slate-100 px-5 py-4 text-sm text-slate-500">
            Showing {filteredShipments.length} of {demoShipments.length} demo shipments
          </div>
        </section>

        <p className="mt-5 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-800">
          <strong>Demo data:</strong> These shipment records are currently
          sample records for the frontend. They are not yet connected to
          the database or blockchain.
        </p>
      </div>

      {selectedShipment && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4"
          onClick={() => setSelectedShipment(null)}
        >
          <div
            className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="mb-6 flex items-start justify-between">
              <div>
                <p className="text-sm font-semibold text-teal-700">
                  Shipment Information
                </p>
                <h2 className="mt-1 text-xl font-bold text-slate-900">
                  {selectedShipment.id}
                </h2>
              </div>

              <button
                onClick={() => setSelectedShipment(null)}
                aria-label="Close shipment details"
                className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X size={20} />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <p className="text-xs text-slate-400">Product</p>
                <p className="mt-1 font-semibold text-slate-800">
                  {selectedShipment.product}
                </p>
              </div>

              <div>
                <p className="text-xs text-slate-400">Batch Code</p>
                <p className="mt-1 font-medium text-slate-800">
                  {selectedShipment.batchCode}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-xs text-slate-400">Origin</p>
                  <p className="mt-1 font-medium text-slate-800">
                    {selectedShipment.origin}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-slate-400">Destination</p>
                  <p className="mt-1 font-medium text-slate-800">
                    {selectedShipment.destination}
                  </p>
                </div>
              </div>

              <div>
                <p className="text-xs text-slate-400">Transporter</p>
                <p className="mt-1 font-medium text-slate-800">
                  {selectedShipment.transporter}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-xs text-slate-400">Dispatch Date</p>
                  <p className="mt-1 font-medium text-slate-800">
                    {selectedShipment.dispatchDate}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-slate-400">Expected Delivery</p>
                  <p className="mt-1 font-medium text-slate-800">
                    {selectedShipment.expectedDate}
                  </p>
                </div>
              </div>

              <div>
                <p className="text-xs text-slate-400">Current Status</p>
                <span
                  className={`mt-2 inline-flex rounded-full px-3 py-1 text-xs font-semibold ${statusStyle(
                    selectedShipment.status
                  )}`}
                >
                  {selectedShipment.status}
                </span>
              </div>
            </div>

            <button
              onClick={() => setSelectedShipment(null)}
              className="mt-7 w-full rounded-xl bg-teal-700 px-4 py-3 text-sm font-semibold text-white hover:bg-teal-800"
            >
              Close Details
            </button>
          </div>
        </div>
      )}
    </main>
  );
}


"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowDownToLine,
  ArrowLeft,
  ArrowUpRight,
  Boxes,
  ChevronDown,
  CirclePlus,
  Eye,
  Filter,
  Package,
  Search,
  ShieldCheck,
} from "lucide-react";

type Product = {
  id: string;
  name: string;
  code: string;
  category: string;
  manufacturer: string;
  date: string;
  status: "Verified" | "Pending";
};

const sampleProducts: Product[] = [
  {
    id: "1",
    name: "Premium Rice",
    code: "RICE-001",
    category: "Agriculture",
    manufacturer: "Golden Farms Ltd.",
    date: "Nov 20, 2026",
    status: "Verified",
  },
  {
    id: "2",
    name: "Vegetable Oil",
    code: "OIL-018",
    category: "Food & Beverages",
    manufacturer: "Fresh Harvest Industries",
    date: "Nov 19, 2026",
    status: "Verified",
  },
  {
    id: "3",
    name: "Refined Sugar",
    code: "SUG-024",
    category: "Food & Beverages",
    manufacturer: "SweetLife Manufacturing",
    date: "Nov 18, 2026",
    status: "Pending",
  },
  {
    id: "4",
    name: "Organic Cocoa",
    code: "COCOA-012",
    category: "Agriculture",
    manufacturer: "Green Valley Farms",
    date: "Nov 16, 2026",
    status: "Verified",
  },
  {
    id: "5",
    name: "Bottled Water",
    code: "WAT-009",
    category: "Beverages",
    manufacturer: "ClearSpring Nigeria",
    date: "Nov 14, 2026",
    status: "Verified",
  },
];

export default function ProductsPage() {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All Categories");

  const filteredProducts = useMemo(() => {
    return sampleProducts.filter((product) => {
      const matchesSearch = [
        product.name,
        product.code,
        product.manufacturer,
      ]
        .join(" ")
        .toLowerCase()
        .includes(search.toLowerCase());

      const matchesCategory =
        category === "All Categories" || product.category === category;

      return matchesSearch && matchesCategory;
    });
  }, [search, category]);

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

        <div className="mb-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <div className="mb-2 flex items-center gap-2 text-sm font-medium text-teal-700">
              <Package size={17} />
              Supply Chain Management
            </div>

            <h1 className="text-3xl font-bold tracking-tight text-slate-900">
              Products
            </h1>

            <p className="mt-2 text-sm text-slate-500">
              Manage and monitor products registered on TraceChain.
            </p>
          </div>

          <Link
            href="/products/new"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-teal-700 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-teal-800"
          >
            <CirclePlus size={18} />
            Register New Product
          </Link>
        </div>

        <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-slate-500">
                Total Products
              </p>
              <div className="rounded-xl bg-teal-50 p-2.5 text-teal-700">
                <Package size={20} />
              </div>
            </div>
            <p className="mt-4 text-3xl font-bold text-slate-900">128</p>
            <p className="mt-1 text-xs text-slate-400">
              Sample dashboard figure
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-slate-500">
                Verified Products
              </p>
              <div className="rounded-xl bg-emerald-50 p-2.5 text-emerald-700">
                <ShieldCheck size={20} />
              </div>
            </div>
            <p className="mt-4 text-3xl font-bold text-slate-900">112</p>
            <p className="mt-1 text-xs text-slate-400">
              Sample dashboard figure
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:col-span-2 lg:col-span-1">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-slate-500">
                Product Categories
              </p>
              <div className="rounded-xl bg-blue-50 p-2.5 text-blue-700">
                <Boxes size={20} />
              </div>
            </div>
            <p className="mt-4 text-3xl font-bold text-slate-900">3</p>
            <p className="mt-1 text-xs text-slate-400">
              Sample dashboard figure
            </p>
          </div>
        </div>

        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex flex-col gap-4 border-b border-slate-100 p-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="font-semibold text-slate-900">
                Registered Products
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                Browse the products currently displayed in the demo.
              </p>
            </div>

            <button
              type="button"
              onClick={() => window.alert("Product export will be added later.")}
              className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-600 transition hover:bg-slate-50"
            >
              <ArrowDownToLine size={16} />
              Export
            </button>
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
                placeholder="Search product name, code or manufacturer..."
                className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-10 pr-4 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-teal-600 focus:ring-2 focus:ring-teal-100"
              />
            </div>

            <div className="relative sm:w-56">
              <Filter
                size={16}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <select
                value={category}
                onChange={(event) => setCategory(event.target.value)}
                className="w-full appearance-none rounded-xl border border-slate-200 bg-white py-3 pl-10 pr-10 text-sm text-slate-700 outline-none transition focus:border-teal-600 focus:ring-2 focus:ring-teal-100"
              >
                <option>All Categories</option>
                <option>Agriculture</option>
                <option>Food & Beverages</option>
                <option>Beverages</option>
              </select>
              <ChevronDown
                size={16}
                className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] text-left">
              <thead className="bg-slate-50">
                <tr className="text-xs uppercase tracking-wider text-slate-500">
                  <th className="px-6 py-4 font-semibold">Product</th>
                  <th className="px-6 py-4 font-semibold">Product Code</th>
                  <th className="px-6 py-4 font-semibold">Category</th>
                  <th className="px-6 py-4 font-semibold">Manufacturer</th>
                  <th className="px-6 py-4 font-semibold">Date Registered</th>
                  <th className="px-6 py-4 font-semibold">Status</th>
                  <th className="px-6 py-4 text-right font-semibold">
                    Action
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {filteredProducts.map((product) => (
                  <tr
                    key={product.id}
                    className="transition hover:bg-slate-50/70"
                  >
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="rounded-xl bg-teal-50 p-2.5 text-teal-700">
                          <Package size={19} />
                        </div>
                        <span className="text-sm font-semibold text-slate-800">
                          {product.name}
                        </span>
                      </div>
                    </td>

                    <td className="px-6 py-4 text-sm font-medium text-slate-600">
                      {product.code}
                    </td>

                    <td className="px-6 py-4 text-sm text-slate-600">
                      {product.category}
                    </td>

                    <td className="px-6 py-4 text-sm text-slate-600">
                      {product.manufacturer}
                    </td>

                    <td className="px-6 py-4 text-sm text-slate-500">
                      {product.date}
                    </td>

                    <td className="px-6 py-4">
                      <span
                        className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
                          product.status === "Verified"
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-amber-50 text-amber-700"
                        }`}
                      >
                        {product.status}
                      </span>
                    </td>

                    <td className="px-6 py-4 text-right">
                      <button
                        type="button"
                        onClick={() =>
                          window.alert(
                            `Product details for ${product.name} will be connected later.`
                          )
                        }
                        className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-semibold text-teal-700 transition hover:bg-teal-50"
                      >
                        <Eye size={16} />
                        View
                        <ArrowUpRight size={14} />
                      </button>
                    </td>
                  </tr>
                ))}

                {filteredProducts.length === 0 && (
                  <tr>
                    <td
                      colSpan={7}
                      className="px-6 py-16 text-center text-sm text-slate-500"
                    >
                      No products match your search. Try another search term or
                      category.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <div className="flex flex-col gap-2 border-t border-slate-100 px-5 py-4 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between">
            <p>
              Showing {filteredProducts.length} of {sampleProducts.length} demo
              products
            </p>
            <p>Live blockchain and database integration is still pending.</p>
          </div>
        </section>
      </div>
    </main>
  );
}

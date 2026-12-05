
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowDownToLine,
  ArrowLeft,
  ArrowUpRight,
  Boxes,
  CirclePlus,
  Eye,
  Package,
  RefreshCw,
  Search,
  ShieldCheck,
  X,
} from "lucide-react";

import {
  getDashboardData,
  type DashboardProduct,
  type DashboardBatch,
} from "@/lib/dashboard-data";

const CONTRACT_ADDRESS =
  "0x5bC73B29410a8Fb73E7cB00f5c149319ECAA8934";

function formatDate(timestamp: number) {
  if (!timestamp) return "Not available";

  return new Date(timestamp * 1000).toLocaleDateString("en-NG", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export default function ProductsPage() {
  const [products, setProducts] = useState<DashboardProduct[]>([]);
  const [batches, setBatches] = useState<DashboardBatch[]>([]);
  const [search, setSearch] = useState("");
  const [selectedProduct, setSelectedProduct] =
    useState<DashboardProduct | null>(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadProducts = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getDashboardData();

      setProducts(data.products);
      setBatches(data.batches);
    } catch (err) {
      console.error("Failed to load products:", err);

      setError(
        err instanceof Error
          ? err.message
          : "Unable to load products from the blockchain."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadProducts();
  }, [loadProducts]);

  const filteredProducts = useMemo(() => {
    const searchTerm = search.toLowerCase().trim();

    return products.filter((product) =>
      [
        product.productId,
        product.name,
        product.description,
        product.manufacturer,
      ]
        .join(" ")
        .toLowerCase()
        .includes(searchTerm)
    );
  }, [products, search]);

  const productsWithBatches = useMemo(() => {
    const productIds = new Set(
      batches.map((batch) => batch.productId)
    );

    return products.filter((product) =>
      productIds.has(product.productId)
    ).length;
  }, [products, batches]);

  const exportProducts = () => {
    if (products.length === 0) return;

    const headers = [
      "Product ID",
      "Product Name",
      "Description",
      "Manufacturer",
      "Date Registered",
      "Blockchain Status",
    ];

    const rows = products.map((product) => [
      product.productId,
      product.name,
      product.description,
      product.manufacturer,
      formatDate(product.createdAt),
      "Registered on-chain",
    ]);

    const csvContent = [headers, ...rows]
      .map((row) =>
        row
          .map(
            (value) =>
              `"${String(value ?? "").replace(/"/g, '""')}"`
          )
          .join(",")
      )
      .join("\n");

    const blob = new Blob([csvContent], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "tracechain-products.csv";
    link.click();

    URL.revokeObjectURL(url);
  };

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

        {error && (
          <div className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4">
            <p className="text-sm font-medium text-red-700">
              Unable to load blockchain products
            </p>
            <p className="mt-1 text-sm text-red-600">{error}</p>

            <button
              onClick={loadProducts}
              className="mt-3 text-sm font-semibold text-red-700 underline"
            >
              Try again
            </button>
          </div>
        )}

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

            <p className="mt-4 text-3xl font-bold text-slate-900">
              {loading ? "..." : products.length}
            </p>

            <p className="mt-1 text-xs text-slate-400">
              Retrieved from Sepolia blockchain
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-slate-500">
                Registered On-chain
              </p>
              <div className="rounded-xl bg-emerald-50 p-2.5 text-emerald-700">
                <ShieldCheck size={20} />
              </div>
            </div>

            <p className="mt-4 text-3xl font-bold text-slate-900">
              {loading ? "..." : products.length}
            </p>

            <p className="mt-1 text-xs text-slate-400">
              Successfully recorded on the blockchain
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:col-span-2 lg:col-span-1">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-slate-500">
                Products with Batches
              </p>
              <div className="rounded-xl bg-blue-50 p-2.5 text-blue-700">
                <Boxes size={20} />
              </div>
            </div>

            <p className="mt-4 text-3xl font-bold text-slate-900">
              {loading ? "..." : productsWithBatches}
            </p>

            <p className="mt-1 text-xs text-slate-400">
              Products with at least one registered batch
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
                Actual product records retrieved from the Sepolia blockchain.
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={loadProducts}
                disabled={loading}
                className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
              >
                <RefreshCw
                  size={16}
                  className={loading ? "animate-spin" : ""}
                />
                Refresh
              </button>

              <button
                type="button"
                onClick={exportProducts}
                disabled={loading || products.length === 0}
                className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
              >
                <ArrowDownToLine size={16} />
                Export
              </button>
            </div>
          </div>

          <div className="border-b border-slate-100 p-5">
            <div className="relative">
              <Search
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search product name, ID or manufacturer..."
                className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-10 pr-4 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-teal-600 focus:ring-2 focus:ring-teal-100"
              />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] text-left">
              <thead className="bg-slate-50">
                <tr className="text-xs uppercase tracking-wider text-slate-500">
                  <th className="px-6 py-4 font-semibold">Product</th>
                  <th className="px-6 py-4 font-semibold">Product ID</th>
                  <th className="px-6 py-4 font-semibold">Manufacturer</th>
                  <th className="px-6 py-4 font-semibold">Date Registered</th>
                  <th className="px-6 py-4 font-semibold">Status</th>
                  <th className="px-6 py-4 text-right font-semibold">
                    Action
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {loading && (
                  <tr>
                    <td
                      colSpan={6}
                      className="px-6 py-16 text-center text-sm text-slate-500"
                    >
                      Loading products from the Sepolia blockchain...
                    </td>
                  </tr>
                )}

                {!loading &&
                  filteredProducts.map((product) => (
                    <tr
                      key={product.productId}
                      className="transition hover:bg-slate-50/70"
                    >
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="rounded-xl bg-teal-50 p-2.5 text-teal-700">
                            <Package size={19} />
                          </div>

                          <div>
                            <p className="text-sm font-semibold text-slate-800">
                              {product.name}
                            </p>
                            <p className="mt-1 max-w-xs truncate text-xs text-slate-400">
                              {product.description || "No description provided"}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-6 py-4 text-sm font-medium text-slate-600">
                        #{product.productId}
                      </td>

                      <td className="px-6 py-4 text-sm text-slate-600">
                        <span title={product.manufacturer}>
                          {product.manufacturer.slice(0, 6)}...
                          {product.manufacturer.slice(-4)}
                        </span>
                      </td>

                      <td className="px-6 py-4 text-sm text-slate-500">
                        {formatDate(product.createdAt)}
                      </td>

                      <td className="px-6 py-4">
                        <span className="inline-flex rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                          Registered
                        </span>
                      </td>

                      <td className="px-6 py-4 text-right">
                        <button
                          type="button"
                          onClick={() => setSelectedProduct(product)}
                          className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-semibold text-teal-700 transition hover:bg-teal-50"
                        >
                          <Eye size={16} />
                          View
                          <ArrowUpRight size={14} />
                        </button>
                      </td>
                    </tr>
                  ))}

                {!loading &&
                  !error &&
                  filteredProducts.length === 0 && (
                    <tr>
                      <td
                        colSpan={6}
                        className="px-6 py-16 text-center text-sm text-slate-500"
                      >
                        No products match your search.
                        Try another search term.
                      </td>
                    </tr>
                  )}
              </tbody>
            </table>
          </div>

          <div className="flex flex-col gap-2 border-t border-slate-100 px-5 py-4 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between">
            <p>
              Showing {loading ? "..." : filteredProducts.length} of{" "}
              {loading ? "..." : products.length} blockchain products
            </p>

            <p>Network: Ethereum Sepolia</p>
          </div>
        </section>

        {selectedProduct && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4"
            onClick={() => setSelectedProduct(null)}
          >
            <div
              className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl"
              onClick={(event) => event.stopPropagation()}
            >
              <div className="mb-6 flex items-start justify-between">
                <div>
                  <p className="text-sm font-medium text-teal-700">
                    Product Details
                  </p>

                  <h2 className="mt-1 text-2xl font-bold text-slate-900">
                    {selectedProduct.name}
                  </h2>

                  <p className="mt-1 text-sm text-slate-500">
                    Product #{selectedProduct.productId}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setSelectedProduct(null)}
                  className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                  aria-label="Close product details"
                >
                  <X size={20} />
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <p className="text-xs font-medium uppercase text-slate-400">
                    Description
                  </p>
                  <p className="mt-1 text-sm text-slate-700">
                    {selectedProduct.description || "No description provided"}
                  </p>
                </div>

                <div>
                  <p className="text-xs font-medium uppercase text-slate-400">
                    Manufacturer Wallet
                  </p>
                  <p className="mt-1 break-all text-sm text-slate-700">
                    {selectedProduct.manufacturer}
                  </p>
                </div>

                <div>
                  <p className="text-xs font-medium uppercase text-slate-400">
                    Date Registered
                  </p>
                  <p className="mt-1 text-sm text-slate-700">
                    {formatDate(selectedProduct.createdAt)}
                  </p>
                </div>

                <div>
                  <p className="text-xs font-medium uppercase text-slate-400">
                    Associated Batches
                  </p>
                  <p className="mt-1 text-sm text-slate-700">
                    {
                      batches.filter(
                        (batch) =>
                          batch.productId === selectedProduct.productId
                      ).length
                    }
                  </p>
                </div>

                <div>
                  <p className="text-xs font-medium uppercase text-slate-400">
                    Blockchain Status
                  </p>
                  <span className="mt-1 inline-flex rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                    Registered on-chain
                  </span>
                </div>
              </div>

              <div className="mt-6 border-t border-slate-100 pt-5">
                <a
                  href={`https://sepolia.etherscan.io/address/${CONTRACT_ADDRESS}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-sm font-semibold text-teal-700 hover:text-teal-800"
                >
                  View Smart Contract on Etherscan
                  <ArrowUpRight size={16} />
                </a>
              </div>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}

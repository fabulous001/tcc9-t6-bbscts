
"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Boxes,
  CheckCircle2,
  ChevronDown,
  FileText,
  Package,
  RotateCcw,
  Save,
  ShieldCheck,
} from "lucide-react";

export default function NewProductPage() {
  const [form, setForm] = useState({
    name: "",
    code: "",
    category: "",
    manufacturer: "",
    country: "",
    description: "",
  });

  const [message, setMessage] = useState("");

  function handleChange(
    event: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) {
    const { name, value } = event.target;
    setForm((previous) => ({ ...previous, [name]: value }));
    setMessage("");
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setMessage(
      "Your form has been validated successfully. Blockchain registration will be connected in a later stage."
    );
  }

  function handleReset() {
    setForm({
      name: "",
      code: "",
      category: "",
      manufacturer: "",
      country: "",
      description: "",
    });
    setMessage("");
  }

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-6 sm:px-6 lg:px-10">
      <div className="mx-auto max-w-5xl">
        <Link
          href="/products"
          className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-slate-500 transition hover:text-teal-700"
        >
          <ArrowLeft size={16} />
          Back to Products
        </Link>

        <div className="mb-8">
          <div className="mb-2 flex items-center gap-2 text-sm font-medium text-teal-700">
            <Package size={17} />
            Supply Chain Management
          </div>

          <h1 className="text-3xl font-bold tracking-tight text-slate-900">
            Register New Product
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Enter the product information to prepare it for registration on
            the TraceChain network.
          </p>
        </div>

        <div className="mb-6 flex items-start gap-3 rounded-xl border border-blue-100 bg-blue-50 p-4">
          <ShieldCheck className="mt-0.5 shrink-0 text-blue-700" size={20} />
          <div>
            <p className="text-sm font-semibold text-blue-900">
              Product registration information
            </p>
            <p className="mt-1 text-xs leading-5 text-blue-800">
              This is currently a demonstration form. Product information is
              not yet being saved to the database or blockchain. Wallet
              verification and manufacturer permissions will be added later.
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="border-b border-slate-100 px-6 py-5">
              <div className="flex items-center gap-3">
                <div className="rounded-xl bg-teal-50 p-2.5 text-teal-700">
                  <Boxes size={21} />
                </div>
                <div>
                  <h2 className="font-semibold text-slate-900">
                    Product Information
                  </h2>
                  <p className="mt-1 text-xs text-slate-500">
                    Provide the basic details of the product.
                  </p>
                </div>
              </div>
            </div>

            <div className="grid gap-6 p-6 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="name"
                  className="mb-2 block text-sm font-medium text-slate-700"
                >
                  Product Name <span className="text-red-500">*</span>
                </label>
                <input
                  id="name"
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  required
                  placeholder="e.g. Premium Rice"
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition placeholder:text-slate-400 focus:border-teal-600 focus:ring-2 focus:ring-teal-100"
                />
              </div>

              <div>
                <label
                  htmlFor="code"
                  className="mb-2 block text-sm font-medium text-slate-700"
                >
                  Product Code <span className="text-red-500">*</span>
                </label>
                <input
                  id="code"
                  name="code"
                  value={form.code}
                  onChange={handleChange}
                  required
                  placeholder="e.g. RICE-001"
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition placeholder:text-slate-400 focus:border-teal-600 focus:ring-2 focus:ring-teal-100"
                />
                <p className="mt-1.5 text-xs text-slate-400">
                  Use a unique code to identify the product.
                </p>
              </div>

              <div>
                <label
                  htmlFor="category"
                  className="mb-2 block text-sm font-medium text-slate-700"
                >
                  Product Category <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <select
                    id="category"
                    name="category"
                    value={form.category}
                    onChange={handleChange}
                    required
                    className="w-full appearance-none rounded-xl border border-slate-200 bg-white px-4 py-3 pr-10 text-sm outline-none transition focus:border-teal-600 focus:ring-2 focus:ring-teal-100"
                  >
                    <option value="">Select a category</option>
                    <option value="Agriculture">Agriculture</option>
                    <option value="Food & Beverages">Food & Beverages</option>
                    <option value="Beverages">Beverages</option>
                    <option value="Electronics">Electronics</option>
                    <option value="Pharmaceuticals">Pharmaceuticals</option>
                    <option value="Other">Other</option>
                  </select>
                  <ChevronDown
                    size={16}
                    className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="manufacturer"
                  className="mb-2 block text-sm font-medium text-slate-700"
                >
                  Manufacturer Name <span className="text-red-500">*</span>
                </label>
                <input
                  id="manufacturer"
                  name="manufacturer"
                  value={form.manufacturer}
                  onChange={handleChange}
                  required
                  placeholder="Enter manufacturer or company name"
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition placeholder:text-slate-400 focus:border-teal-600 focus:ring-2 focus:ring-teal-100"
                />
              </div>

              <div className="sm:col-span-2">
                <label
                  htmlFor="country"
                  className="mb-2 block text-sm font-medium text-slate-700"
                >
                  Country of Origin <span className="text-red-500">*</span>
                </label>
                <input
                  id="country"
                  name="country"
                  value={form.country}
                  onChange={handleChange}
                  required
                  placeholder="e.g. Nigeria"
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition placeholder:text-slate-400 focus:border-teal-600 focus:ring-2 focus:ring-teal-100"
                />
              </div>

              <div className="sm:col-span-2">
                <label
                  htmlFor="description"
                  className="mb-2 block text-sm font-medium text-slate-700"
                >
                  Product Description
                </label>
                <div className="relative">
                  <FileText
                    size={17}
                    className="absolute left-3 top-3.5 text-slate-400"
                  />
                  <textarea
                    id="description"
                    name="description"
                    value={form.description}
                    onChange={handleChange}
                    rows={5}
                    placeholder="Provide a brief description of the product, its features and other relevant information..."
                    className="w-full resize-y rounded-xl border border-slate-200 py-3 pl-10 pr-4 text-sm outline-none transition placeholder:text-slate-400 focus:border-teal-600 focus:ring-2 focus:ring-teal-100"
                  />
                </div>
              </div>
            </div>

            {message && (
              <div className="mx-6 mb-5 flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm leading-6 text-emerald-800">
                <CheckCircle2 size={19} className="mt-0.5 shrink-0" />
                <p>{message}</p>
              </div>
            )}

            <div className="flex flex-col-reverse justify-between gap-3 border-t border-slate-100 bg-slate-50/70 px-6 py-5 sm:flex-row">
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-100"
              >
                <RotateCcw size={16} />
                Clear Form
              </button>

              <button
                type="submit"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-teal-700 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-teal-800"
              >
                <Save size={17} />
                Validate Product Details
              </button>
            </div>
          </div>
        </form>

        <p className="mt-5 text-center text-xs leading-5 text-slate-400">
          TraceChain records product information and supply chain events to
          support transparency and traceability.
        </p>
      </div>
    </main>
  );
}

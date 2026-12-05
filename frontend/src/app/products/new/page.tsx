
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
  AlertCircle,
  ExternalLink,
  Loader2,
} from "lucide-react";
import { getSupplyChainContract } from "@/lib/contract-client";
import { getDashboardData } from "@/lib/dashboard-data";

const EXPLORER_URL = "https://sepolia.etherscan.io/tx/";

type SignerWithAddress = {
  getAddress: () => Promise<string>;
};

// Standardise product codes before comparing them.
function normalizeProductCode(code: string) {
  return code.trim().toUpperCase();
}

// Extract the Product Code field from the on-chain description.
function extractProductCode(description: string) {
  const match = description.match(/^Product Code:\s*(.*?)\s*$/im);

  return match?.[1]?.trim() ?? "";
}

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
  const [error, setError] = useState("");
  const [walletAddress, setWalletAddress] = useState("");
  const [isAuthorized, setIsAuthorized] = useState(false);
  const [isChecking, setIsChecking] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [productId, setProductId] = useState("");
  const [transactionHash, setTransactionHash] = useState("");

  function handleChange(
    event: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) {
    const { name, value } = event.target;

    setForm((previous) => ({ ...previous, [name]: value }));
    setMessage("");
    setError("");
  }

  async function checkManufacturerAccess() {
    setIsChecking(true);
    setError("");
    setMessage("");
    setIsAuthorized(false);
    setWalletAddress("");
    setProductId("");
    setTransactionHash("");

    try {
      const contract = await getSupplyChainContract();

      const signer = contract.runner as unknown as SignerWithAddress;
      const address = await signer.getAddress();

      const role = await contract.MANUFACTURER_ROLE();
      const authorized = await contract.hasRole(role, address);

      setWalletAddress(address);
      setIsAuthorized(authorized);

      if (authorized) {
        setMessage(
          "Manufacturer access confirmed. You can now register products."
        );
      } else {
        setError(
          "This wallet has not been authorised as a manufacturer. Please contact the TraceChain administrator."
        );
      }
    } catch (err) {
      console.error("Manufacturer access check failed:", err);

      setError(
        err instanceof Error
          ? err.message
          : "Unable to verify your wallet. Please connect MetaMask and select Ethereum Sepolia."
      );
    } finally {
      setIsChecking(false);
    }
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setError("");
    setMessage("");
    setProductId("");
    setTransactionHash("");

    if (!isAuthorized) {
      setError("Please verify your manufacturer access before registering.");
      return;
    }

    if (!form.code.trim()) {
      setError("Please enter a valid product code.");
      return;
    }

    setIsSubmitting(true);

    try {
      const contract = await getSupplyChainContract();

      const signer = contract.runner as unknown as SignerWithAddress;
      const currentAddress = await signer.getAddress();

      // Recheck permissions immediately before submitting.
      const role = await contract.MANUFACTURER_ROLE();
      const authorized = await contract.hasRole(role, currentAddress);

      if (!authorized) {
        setIsAuthorized(false);
        throw new Error(
          "This wallet no longer has manufacturer permission."
        );
      }

      if (currentAddress.toLowerCase() !== walletAddress.toLowerCase()) {
        setIsAuthorized(false);
        throw new Error(
          "Your connected wallet has changed. Please verify your manufacturer access again."
        );
      }

      // Check existing blockchain products for duplicate product codes.
      setMessage("Checking existing product codes on the blockchain...");

      const normalizedCode = normalizeProductCode(form.code);

      const dashboardData = await getDashboardData();

      const duplicateCode = dashboardData.products.some((product) => {
        const existingCode = extractProductCode(product.description);

        return (
          normalizeProductCode(existingCode) === normalizedCode
        );
      });

      if (duplicateCode) {
        throw new Error(
          `Product code "${form.code.trim()}" already exists. Please use a different product code.`
        );
      }

      // Prepare the product information for blockchain storage.
      const fullDescription = [
        `Product Code: ${form.code.trim()}`,
        `Category: ${form.category}`,
        `Manufacturer Name: ${form.manufacturer}`,
        `Country of Origin: ${form.country}`,
        `Additional Description: ${form.description || "Not provided"}`,
      ].join("\n");

      setMessage("Please confirm the transaction in MetaMask.");

      const transaction = await contract.registerProduct(
        form.name.trim(),
        fullDescription
      );

      setMessage(
        "Transaction submitted. Waiting for blockchain confirmation..."
      );

      const receipt = await transaction.wait();

      if (!receipt || receipt.status !== 1) {
        throw new Error("The blockchain transaction was not successful.");
      }

      let registeredProductId = "";

      for (const log of receipt.logs) {
        try {
          const parsed = contract.interface.parseLog({
            topics: [...log.topics],
            data: log.data,
          });

          if (parsed?.name === "ProductRegistered") {
            registeredProductId = parsed.args.productId.toString();
            break;
          }
        } catch {
          // Ignore logs that do not belong to this contract interface.
        }
      }

      setProductId(registeredProductId || "Confirmed");
      setTransactionHash(receipt.hash);
      setMessage(
        "Congratulations! Your product has been successfully registered on Ethereum Sepolia."
      );

      setForm({
        name: "",
        code: "",
        category: "",
        manufacturer: "",
        country: "",
        description: "",
      });
    } catch (err) {
      console.error("Product registration failed:", err);

      setError(
        err instanceof Error
          ? err.message
          : "Product registration failed. Please try again."
      );
    } finally {
      setIsSubmitting(false);
    }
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
    setError("");
    setProductId("");
    setTransactionHash("");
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
            Register a product directly on the TraceChain Ethereum blockchain.
          </p>
        </div>

        <div className="mb-6 rounded-xl border border-blue-100 bg-blue-50 p-4">
          <div className="flex items-start gap-3">
            <ShieldCheck className="mt-0.5 shrink-0 text-blue-700" size={20} />

            <div>
              <p className="text-sm font-semibold text-blue-900">
                Blockchain registration
              </p>

              <p className="mt-1 text-xs leading-5 text-blue-800">
                Only wallets authorised with the Manufacturer role can
                register products. Transactions are submitted to Ethereum
                Sepolia and require Sepolia test ETH for gas fees.
              </p>
            </div>
          </div>
        </div>

        <div className="mb-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="font-semibold text-slate-900">
            Manufacturer Wallet Verification
          </h2>

          <p className="mt-1 text-xs leading-5 text-slate-500">
            Connect your MetaMask wallet and verify that the administrator
            has granted you manufacturer permission.
          </p>

          <button
            type="button"
            onClick={checkManufacturerAccess}
            disabled={isChecking || isSubmitting}
            className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-teal-700 px-5 py-3 text-sm font-semibold text-white transition hover:bg-teal-800 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
          >
            {isChecking ? (
              <Loader2 size={17} className="animate-spin" />
            ) : (
              <ShieldCheck size={17} />
            )}

            {isChecking
              ? "Checking Wallet..."
              : "Connect & Verify Manufacturer Access"}
          </button>

          {walletAddress && (
            <div className="mt-4 rounded-xl bg-slate-50 p-3">
              <p className="text-xs text-slate-500">Connected wallet</p>
              <p className="mt-1 break-all text-xs font-semibold text-slate-800">
                {walletAddress}
              </p>
            </div>
          )}

          {isAuthorized && (
            <p className="mt-3 flex items-center gap-2 text-sm font-medium text-emerald-700">
              <CheckCircle2 size={17} />
              Manufacturer access verified.
            </p>
          )}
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
                    Provide the details of the product you want to register.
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
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-teal-600 focus:ring-2 focus:ring-teal-100"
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
                  placeholder="e.g. RICE-002"
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-teal-600 focus:ring-2 focus:ring-teal-100"
                />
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
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-teal-600 focus:ring-2 focus:ring-teal-100"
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
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-teal-600 focus:ring-2 focus:ring-teal-100"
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
                    placeholder="Provide additional information about the product..."
                    className="w-full resize-y rounded-xl border border-slate-200 py-3 pl-10 pr-4 text-sm outline-none transition focus:border-teal-600 focus:ring-2 focus:ring-teal-100"
                  />
                </div>
              </div>
            </div>

            <div className="mx-6 mb-5 rounded-xl border border-amber-100 bg-amber-50 p-3">
              <p className="text-xs leading-5 text-amber-800">
                Product code, category, manufacturer name and country of origin
                are stored in the on-chain product description. TraceChain
                checks existing blockchain records to prevent duplicate
                product codes before registration. The smart contract
                separately records the actual registering wallet address.
              </p>
            </div>

            {message && (
              <div className="mx-6 mb-5 flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm leading-6 text-emerald-800">
                <CheckCircle2 size={19} className="mt-0.5 shrink-0" />
                <p>{message}</p>
              </div>
            )}

            {error && (
              <div className="mx-6 mb-5 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-4 text-sm leading-6 text-red-700">
                <AlertCircle size={19} className="mt-0.5 shrink-0" />
                <p>{error}</p>
              </div>
            )}

            {transactionHash && (
              <div className="mx-6 mb-5 rounded-xl border border-emerald-200 bg-emerald-50 p-4">
                <p className="text-sm font-semibold text-emerald-900">
                  Blockchain Transaction Confirmed
                </p>

                <p className="mt-2 text-sm text-emerald-800">
                  Product ID: <strong>{productId}</strong>
                </p>

                <a
                  href={`${EXPLORER_URL}${transactionHash}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-3 inline-flex items-center gap-2 text-sm font-semibold text-teal-700 hover:text-teal-900"
                >
                  View Transaction on Etherscan
                  <ExternalLink size={15} />
                </a>
              </div>
            )}

            <div className="flex flex-col-reverse justify-between gap-3 border-t border-slate-100 bg-slate-50/70 px-6 py-5 sm:flex-row">
              <button
                type="button"
                onClick={handleReset}
                disabled={isSubmitting}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-100 disabled:opacity-50"
              >
                <RotateCcw size={16} />
                Clear Form
              </button>

              <button
                type="submit"
                disabled={!isAuthorized || isSubmitting || isChecking}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-teal-700 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-teal-800 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isSubmitting ? (
                  <Loader2 size={17} className="animate-spin" />
                ) : (
                  <Save size={17} />
                )}

                {isSubmitting
                  ? "Registering on Blockchain..."
                  : "Register Product on Blockchain"}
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

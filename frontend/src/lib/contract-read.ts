
import { JsonRpcProvider, Contract } from "ethers";
import SupplyChainABI from "./abi/SupplyChain.json";
import {
  CONTRACT_ADDRESS,
  SEPOLIA_CHAIN_ID,
} from "./contract";

const rpcUrl = process.env.NEXT_PUBLIC_SEPOLIA_RPC_URL;

if (!rpcUrl) {
  throw new Error("Sepolia RPC URL is not configured.");
}

const provider = new JsonRpcProvider(
  rpcUrl,
  undefined,
  {
    batchMaxCount: 1,
  }
);

export function getReadOnlySupplyChainContract() {
  return new Contract(
    CONTRACT_ADDRESS,
    SupplyChainABI,
    provider
  );
}

export { provider, SEPOLIA_CHAIN_ID };

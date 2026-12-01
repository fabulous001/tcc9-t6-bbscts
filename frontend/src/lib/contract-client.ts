import { BrowserProvider, Contract } from "ethers";
import SupplyChainABI from "./abi/SupplyChain.json";
import {
  CONTRACT_ADDRESS,
  SEPOLIA_CHAIN_ID,
} from "./contract";

export async function getSupplyChainContract() {
  if (!window.ethereum) {
    throw new Error("MetaMask is not installed.");
  }

  const provider = new BrowserProvider(window.ethereum);

  const network = await provider.getNetwork();

  if (network.chainId !== BigInt(SEPOLIA_CHAIN_ID)) {
    throw new Error(
      "Please connect your wallet to Ethereum Sepolia."
    );
  }

  const signer = await provider.getSigner();

  const contract = new Contract(
    CONTRACT_ADDRESS,
    SupplyChainABI,
    signer
  );

  return contract;
}
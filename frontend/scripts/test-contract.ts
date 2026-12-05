import { JsonRpcProvider, Contract } from "ethers";
import SupplyChainABI from "../src/lib/abi/SupplyChain.json";

const rpcUrl = process.env.NEXT_PUBLIC_SEPOLIA_RPC_URL;

const sleep = (ms: number) =>
  new Promise((resolve) => setTimeout(resolve, ms));

async function main() {
  if (!rpcUrl) {
    throw new Error("Sepolia RPC URL is missing.");
  }

  const provider = new JsonRpcProvider(rpcUrl, 11155111, {
    staticNetwork: true,
  });

  const contract = new Contract(
    "0x5bC73B29410a8Fb73E7cB00f5c149319ECAA8934",
    SupplyChainABI,
    provider
  );

  const deploymentBlock = 12181754;
  const latestBlock = await provider.getBlockNumber();
  const chunkSize = 2000;

  const productEvents: any[] = [];
  const batchEvents: any[] = [];

  console.log("Scanning Sepolia...");
  console.log("Latest block:", latestBlock);

  for (
    let fromBlock = deploymentBlock;
    fromBlock <= latestBlock;
    fromBlock += chunkSize
  ) {
    const toBlock = Math.min(
      fromBlock + chunkSize - 1,
      latestBlock
    );

    console.log(`Scanning ${fromBlock} - ${toBlock}`);

    const products = await contract.queryFilter(
      contract.filters.ProductRegistered(),
      fromBlock,
      toBlock
    );

    const batches = await contract.queryFilter(
      contract.filters.BatchRegistered(),
      fromBlock,
      toBlock
    );

    productEvents.push(...products);
    batchEvents.push(...batches);

    await sleep(300);
  }

  console.log("\nREGISTERED PRODUCTS:");

  for (const event of productEvents) {
    console.log({
      productId: event.args.productId.toString(),
      name: event.args.name,
    });
  }

  console.log("\nREGISTERED BATCHES:");

  for (const event of batchEvents) {
    console.log({
      batchId: event.args.batchId.toString(),
      productId: event.args.productId.toString(),
      batchCode: event.args.batchCode,
    });
  }

  console.log("\nTOTAL PRODUCTS:", productEvents.length);
  console.log("TOTAL BATCHES:", batchEvents.length);
}

main().catch(console.error);

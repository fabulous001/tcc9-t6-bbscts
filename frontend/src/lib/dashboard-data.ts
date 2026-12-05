
import {
  getReadOnlySupplyChainContract,
  provider,
} from "./contract-read";

export const STATUS_NAMES = [
  "Registered",
  "At Supplier",
  "In Transit",
  "At Distributor",
  "At Retailer",
  "Delivered",
];

type ChainEvent = {
  args: Record<string, unknown>;
  blockNumber: number;
  transactionHash: string;
};

export type DashboardProduct = {
  productId: string;
  name: string;
  description: string;
  manufacturer: string;
  createdAt: number;
};

export type DashboardBatch = {
  batchId: string;
  productId: string;
  productName: string;
  batchCode: string;
  currentOwner: string;
  status: number;
  location: string;
  createdAt: number;
  updatedAt: number;
};

export type DashboardActivity = {
  title: string;
  detail: string;
  status: string;
  time: string;
  timestamp: number;
  transactionHash: string;
};

export type DashboardData = {
  products: DashboardProduct[];
  batches: DashboardBatch[];
  activities: DashboardActivity[];
  latestBlock: number;
};

const sleep = (ms: number) =>
  new Promise((resolve) => setTimeout(resolve, ms));

function formatTime(timestamp: number) {
  return new Date(timestamp * 1000).toLocaleString();
}

// Retry temporary RPC failures, including Infura rate limits.
async function withRetry<T>(
  operation: () => Promise<T>,
  description: string
): Promise<T> {
  let lastError: unknown;

  for (let attempt = 0; attempt < 4; attempt++) {
    try {
      return await operation();
    } catch (error) {
      lastError = error;

      if (attempt < 3) {
        const waitTime = 1000 * 2 ** attempt;
        await sleep(waitTime);
      }
    }
  }

  const message =
    lastError instanceof Error
      ? lastError.message
      : String(lastError);

  throw new Error(`${description} failed: ${message}`);
}

export async function getDashboardData(): Promise<DashboardData> {
  const contract = getReadOnlySupplyChainContract();

  const deploymentBlock = 12181754;
  const chunkSize = 5000;
  const requestDelay = 350;

  const latestBlock = await withRetry(
    () => provider.getBlockNumber(),
    "Getting latest block"
  );

  const productEvents: ChainEvent[] = [];
  const batchEvents: ChainEvent[] = [];
  const statusEvents: ChainEvent[] = [];

  // Scan blockchain events sequentially to reduce RPC pressure.
  for (
    let fromBlock = deploymentBlock;
    fromBlock <= latestBlock;
    fromBlock += chunkSize
  ) {
    const toBlock = Math.min(
      fromBlock + chunkSize - 1,
      latestBlock
    );

    // 1. Product registration events.
    const products = await withRetry(
      () =>
        contract.queryFilter(
          contract.filters.ProductRegistered(),
          fromBlock,
          toBlock
        ),
      "Reading product registration events"
    );

    for (const event of products) {
      if ("args" in event) {
        productEvents.push(event as unknown as ChainEvent);
      }
    }

    await sleep(requestDelay);

    // 2. Batch registration events.
    const batches = await withRetry(
      () =>
        contract.queryFilter(
          contract.filters.BatchRegistered(),
          fromBlock,
          toBlock
        ),
      "Reading batch registration events"
    );

    for (const event of batches) {
      if ("args" in event) {
        batchEvents.push(event as unknown as ChainEvent);
      }
    }

    await sleep(requestDelay);

    // 3. Batch status update events.
    const statuses = await withRetry(
      () =>
        contract.queryFilter(
          contract.filters.BatchStatusUpdated(),
          fromBlock,
          toBlock
        ),
      "Reading batch status events"
    );

    for (const event of statuses) {
      if ("args" in event) {
        statusEvents.push(event as unknown as ChainEvent);
      }
    }

    await sleep(requestDelay);
  }

  // Retrieve actual product information.
  const productIds = [
    ...new Set(
      productEvents.map((event) =>
        String(event.args.productId)
      )
    ),
  ];

  const productsData: DashboardProduct[] = [];

  for (const id of productIds) {
    const product = await withRetry(
      () => contract.getProduct(id),
      `Reading product ${id}`
    );

    productsData.push({
      productId: String(product.productId),
      name: product.name,
      description: product.description,
      manufacturer: product.manufacturer,
      createdAt: Number(product.createdAt),
    });

    await sleep(200);
  }


  const productNames = new Map(
    productsData.map((product) => [
      product.productId,
      product.name,
    ])
  );

  // Retrieve actual batch and tracking information.
  const batchIds = [
    ...new Set(
      batchEvents.map((event) =>
        String(event.args.batchId)
      ),
    ),
  ];

  const batchesData: DashboardBatch[] = [];

  for (const id of batchIds) {
    const batch = await withRetry(
      () => contract.getBatch(id),
      `Reading batch ${id}`
    );

    await sleep(200);

    const history = await withRetry(
      () => contract.getBatchHistory(id),
      `Reading history for batch ${id}`
    );

    const latestHistory =
      history.length > 0
        ? history[history.length - 1]
        : null;

    batchesData.push({
      batchId: String(batch.batchId),
      productId: String(batch.productId),
      productName:
        productNames.get(String(batch.productId)) ??
        "Unknown Product",
      batchCode: batch.batchCode,
      currentOwner: batch.currentOwner,
      status: Number(batch.status),
      location: latestHistory?.location ?? "Not recorded",
      createdAt: Number(batch.createdAt),
      updatedAt: Number(
        latestHistory?.timestamp ?? batch.createdAt
      ),
    });

    await sleep(200);
  }

  // Build genuine activity records from blockchain events.
  const activities: DashboardActivity[] = [];

  for (const event of productEvents) {
    const block = await withRetry(
      () => provider.getBlock(event.blockNumber),
      "Reading product registration block"
    );

    const timestamp = block?.timestamp ?? 0;

    activities.push({
      title: "Product registered",
      detail: String(event.args.name),
      status: "Registered",
      time: formatTime(timestamp),
      timestamp,
      transactionHash: event.transactionHash,
    });

    await sleep(200);
  }

  for (const event of statusEvents) {
    const batchId = String(event.args.batchId);
    const status = Number(event.args.status);
    const location = String(event.args.location);
    const timestamp = Number(event.args.timestamp);

    activities.push({
      title:
        status === 0
          ? "New batch registered"
          : "Batch status updated",
      detail: `Batch ${batchId} · ${location}`,
      status: STATUS_NAMES[status] ?? "Unknown",
      time: formatTime(timestamp),
      timestamp,
      transactionHash: event.transactionHash,
    });
  }

  activities.sort(
    (a, b) => b.timestamp - a.timestamp
  );

  batchesData.sort(
    (a, b) => b.createdAt - a.createdAt
  );

  return {
    products: productsData,
    batches: batchesData,
    activities: activities.slice(0, 8),
    latestBlock,
  };
}

import Web3 from "web3";
import { CONTRACT_ABI, CONTRACT_ADDRESS, NETWORK_CONFIG } from "./MintifyNFT";

// Extends the window to include the injected Ethereum provider (MetaMask)
declare global {
  interface Window {
    ethereum?: {
      request: (args: { method: string; params?: unknown[] }) => Promise<unknown>;
      on?: (event: string, handler: (...args: unknown[]) => void) => void;
      removeListener?: (event: string, handler: (...args: unknown[]) => void) => void;
      isMetaMask?: boolean;
    };
  }
}

export type WalletState = {
  account: string | null;
  chainId: string | null;
  balance: string;
  isConnected: boolean;
};

export const INITIAL_WALLET_STATE: WalletState = {
  account: null,
  chainId: null,
  balance: "0",
  isConnected: false,
};

/** Checks whether MetaMask (or another EIP-1193 provider) is installed */
export function hasMetaMask(): boolean {
  return typeof window.ethereum !== "undefined" && !!window.ethereum?.isMetaMask;
}

/** Requests that MetaMask connect and return the user's accounts */
export async function requestAccounts(): Promise<string[]> {
  if (!window.ethereum) throw new Error("MetaMask not found");
  const accounts = (await window.ethereum.request({
    method: "eth_requestAccounts",
  })) as string[];
  return accounts;
}

/** Returns the current chain ID as a hex string (e.g. "0x7a69") */
export async function getChainId(): Promise<string> {
  if (!window.ethereum) throw new Error("MetaMask not found");
  return (await window.ethereum.request({ method: "eth_chainId" })) as string;
}

/** Checks if the connected chain is the local Anvil network (chain ID 31337) */
export function isCorrectNetwork(chainId: string | null): boolean {
  if (!chainId) return false;
  return parseInt(chainId, 16) === parseInt(NETWORK_CONFIG.chainId, 10);
}

/** Prompts MetaMask to switch to the local Anvil network */
export async function switchToNetwork(): Promise<void> {
  if (!window.ethereum) throw new Error("MetaMask not found");
  try {
    await window.ethereum.request({
      method: "wallet_switchEthereumChain",
      params: [{ chainId: "0x" + parseInt(NETWORK_CONFIG.chainId, 10).toString(16) }],
    });
  } catch (switchError) {
    // Chain not added yet — add it then switch
    const err = switchError as { code?: number };
    if (err.code === 4902) {
      await window.ethereum.request({
        method: "wallet_addEthereumChain",
        params: [
          {
            chainId: "0x" + parseInt(NETWORK_CONFIG.chainId, 10).toString(16),
            chainName: NETWORK_CONFIG.chainName,
            rpcUrls: NETWORK_CONFIG.rpcUrls,
            nativeCurrency: NETWORK_CONFIG.nativeCurrency,
          },
        ],
      });
    } else {
      throw switchError;
    }
  }
}

/** Returns a Web3 instance backed by the MetaMask provider */
export function getWeb3(): Web3 {
  if (!window.ethereum) throw new Error("MetaMask not found");
  return new Web3(window.ethereum);
}

/** Returns a Web3 contract instance for the MintifyNFT contract */
export function getContract(web3: Web3) {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return new web3.eth.Contract(CONTRACT_ABI as any, CONTRACT_ADDRESS);
}

/** Returns the ETH balance of an address, formatted in ether */
export async function getBalance(web3: Web3, account: string): Promise<string> {
  const wei = await web3.eth.getBalance(account);
  return web3.utils.fromWei(wei, "ether");
}

/** NFT metadata after it is fetched and parsed from the contract */
export type NFT = {
  tokenId: string;
  owner: string;
  tokenURI: string;
  name?: string;
  description?: string;
  image?: string;
  /** Current listing price in ETH (e.g. "0.12") */
  price?: string;
  /** Pre-discount price in ETH — when higher than `price`, a discount badge is shown */
  originalPrice?: string;
  /** Marks the NFT as newly listed (shows a NEW badge) */
  isNew?: boolean;
  /** Marks the NFT as a hot seller (shows a HOT SELL badge) */
  isHot?: boolean;
};

/** Safely extracts a string field from parsed JSON metadata */
function metaString(
  json: Record<string, unknown>,
  key: string,
): string | undefined {
  const value = json[key];
  if (typeof value === "string" && value.length > 0) return value;
  if (typeof value === "number") return String(value);
  return undefined;
}

/** Safely extracts a boolean field from parsed JSON metadata */
function metaBool(json: Record<string, unknown>, key: string): boolean | undefined {
  const value = json[key];
  if (typeof value === "boolean") return value;
  if (typeof value === "string") return value === "true";
  return undefined;
}

/** Maps raw metadata JSON to the marketplace-aware NFT fields */
export function parseMetadataJSON(
  json: Record<string, unknown>,
): {
  name?: string;
  description?: string;
  image?: string;
  price?: string;
  originalPrice?: string;
  isNew?: boolean;
  isHot?: boolean;
} {
  return {
    name: metaString(json, "name"),
    description: metaString(json, "description"),
    image: metaString(json, "image"),
    price: metaString(json, "price"),
    originalPrice: metaString(json, "originalPrice"),
    isNew: metaBool(json, "isNew"),
    isHot: metaBool(json, "isHot"),
  };
}

/** Parses a token URI into structured metadata. Handles data URIs and HTTP links. */
export async function parseMetadata(
  web3: Web3,
  tokenURI: string,
): Promise<{
  name?: string;
  description?: string;
  image?: string;
  price?: string;
  originalPrice?: string;
  isNew?: boolean;
  isHot?: boolean;
}> {
  try {
    if (tokenURI.startsWith("data:application/json")) {
      // data URI — decode inline (base64)
      const encoded = tokenURI.split(",")[1] ?? "";
      const decoded = atob(encoded);
      return parseMetadataJSON(JSON.parse(decoded));
    }
    if (tokenURI.startsWith("data:")) {
      const decoded = decodeURIComponent(tokenURI.split(",")[1] ?? "");
      return parseMetadataJSON(JSON.parse(decoded));
    }
    // HTTP or IPFS — try to fetch
    const response = await fetch(tokenURI);
    return parseMetadataJSON(await response.json());
  } catch {
    return {};
  }
}

/** Fetches all NFTs owned by a given wallet address from the contract */
export async function fetchOwnedNFTs(
  web3: Web3,
  account: string,
): Promise<NFT[]> {
  const contract = getContract(web3);
  const tokenIds: string[] = (await contract.methods
    .tokensOfOwner(account)
    .call({ from: account })) as unknown as string[];

  const nfts: NFT[] = [];
  for (const id of tokenIds) {
    const owner = (await contract.methods.ownerOf(id).call()) as string;
    const tokenURI = (await contract.methods.tokenURI(id).call()) as string;
    const meta = await parseMetadata(web3, tokenURI);
    nfts.push({
      tokenId: id.toString(),
      owner,
      tokenURI,
      ...meta,
    });
  }
  return nfts;
}

/** Fetches all NFTs ever minted on the contract (1 through totalSupply) */
export async function fetchAllNFTs(web3: Web3): Promise<NFT[]> {
  const contract = getContract(web3);
  const total: string = (await contract.methods.totalSupply().call()) as string;
  const count = parseInt(total, 10);

  const nfts: NFT[] = [];
  for (let i = 1; i <= count; i++) {
    const id = i.toString();
    const owner = (await contract.methods.ownerOf(id).call()) as string;
    const tokenURI = (await contract.methods.tokenURI(id).call()) as string;
    const meta = await parseMetadata(web3, tokenURI);
    nfts.push({
      tokenId: id,
      owner,
      tokenURI,
      ...meta,
    });
  }
  return nfts;
}

/** Builds a base64-encoded data URI containing the NFT metadata JSON */
export function buildMetadataURI(
  name: string,
  description: string,
  image: string,
  extra?: { price?: string; originalPrice?: string; isNew?: boolean; isHot?: boolean },
): string {
  const json = JSON.stringify({ name, description, image, ...extra });
  const encoded = btoa(unescape(encodeURIComponent(json)));
  return `data:application/json;base64,${encoded}`;
}

/** Builds a data URI from an image File object (for local file uploads) */
export function buildMetadataFromFile(
  name: string,
  description: string,
  file: File,
): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const imageBase64 = reader.result as string;
      const json = JSON.stringify({ name, description, image: imageBase64 });
      const encoded = btoa(unescape(encodeURIComponent(json)));
      resolve(`data:application/json;base64,${encoded}`);
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

/** Subscribes to account/chain changes in MetaMask and fires callbacks */
export function subscribeToWalletChanges(
  onAccountsChanged: (accounts: string[]) => void,
  onChainChanged: (chainId: string) => void,
): () => void {
  if (!window.ethereum?.on) return () => {};
  const accountsHandler = (...args: unknown[]) => {
    onAccountsChanged(args[0] as string[]);
  };
  const chainHandler = (...args: unknown[]) => {
    onChainChanged(args[0] as string);
  };
  window.ethereum.on("accountsChanged", accountsHandler);
  window.ethereum.on("chainChanged", chainHandler);

  return () => {
    window.ethereum?.removeListener?.("accountsChanged", accountsHandler);
    window.ethereum?.removeListener?.("chainChanged", chainHandler);
  };
}

import { useEffect, useState, useCallback } from "react";
import type Web3 from "web3";
import {
  fetchOwnedNFTs,
  fetchAllNFTs,
  getContract,
  buildMetadataURI,
  type NFT,
} from "@/contracts/web3Service";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type MintReceipt = any;

export type MintStatus = "idle" | "pending" | "success" | "error";

export function useNFTCollection(web3: Web3 | null, account: string | null) {
  const [ownedNFTs, setOwnedNFTs] = useState<NFT[]>([]);
  const [allNFTs, setAllNFTs] = useState<NFT[]>([]);
  const [totalSupply, setTotalSupply] = useState("0");
  const [loading, setLoading] = useState(false);
  const [mintStatus, setMintStatus] = useState<MintStatus>("idle");
  const [mintError, setMintError] = useState<string | null>(null);
  const [lastMintedTokenId, setLastMintedTokenId] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    if (!web3) return;
    setLoading(true);
    try {
      const all = await fetchAllNFTs(web3);
      setAllNFTs(all);
      setTotalSupply(all.length.toString());
      if (account) {
        const owned = await fetchOwnedNFTs(web3, account);
        setOwnedNFTs(owned);
      } else {
        setOwnedNFTs([]);
      }
    } catch (err) {
      console.error("Failed to fetch NFTs:", err);
    } finally {
      setLoading(false);
    }
  }, [web3, account]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const mint = useCallback(
    async (name: string, description: string, image: string): Promise<boolean> => {
      if (!web3 || !account) {
        setMintError("Wallet not connected");
        setMintStatus("error");
        return false;
      }
      setMintStatus("pending");
      setMintError(null);
      try {
        const contract = getContract(web3);
        const metadataURI = buildMetadataURI(name, description, image);
        const receipt: MintReceipt = await contract.methods
          .mint(metadataURI)
          .send({ from: account });

        // The NFTMinted event carries the new token ID
        const tokenId =
          receipt.events?.NFTMinted?.returnValues?.tokenId ??
          receipt.events?.Transfer?.[0]?.returnValues?.tokenId;

        setLastMintedTokenId(tokenId?.toString() ?? null);
        setMintStatus("success");
        await refresh();
        return true;
      } catch (err) {
        const msg =
          err instanceof Error ? err.message : "Minting failed. Please try again.";
        setMintError(msg);
        setMintStatus("error");
        return false;
      }
    },
    [web3, account, refresh],
  );

  const resetMintStatus = useCallback(() => {
    setMintStatus("idle");
    setMintError(null);
    setLastMintedTokenId(null);
  }, []);

  return {
    ownedNFTs,
    allNFTs,
    totalSupply,
    loading,
    mintStatus,
    mintError,
    lastMintedTokenId,
    mint,
    refresh,
    resetMintStatus,
  };
}

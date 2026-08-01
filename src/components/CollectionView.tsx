import { useMemo } from "react";
import { NFTCard } from "./NFTCard";
import { RefreshCw, Loader2, Wallet, ImageOff } from "lucide-react";
import type { NFT } from "@/contracts/web3Service";
import { SHOWCASE_NFTs, simulateShowcasePurchase } from "@/data/showcaseNFTs";

type CollectionViewProps = {
  nfts: NFT[];
  loading: boolean;
  onRefresh: () => void;
  walletConnected: boolean;
};

export function CollectionView({
  nfts,
  loading,
  onRefresh,
  walletConnected,
}: CollectionViewProps) {
  const sorted = useMemo(
    () => [...nfts].sort((a, b) => parseInt(b.tokenId, 10) - parseInt(a.tokenId, 10)),
    [nfts],
  );

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-white">My NFTs</h2>
          <p className="mt-1 text-sm text-zinc-500">
            NFTs owned by your connected wallet ({nfts.length})
          </p>
        </div>
        <button
          onClick={onRefresh}
          disabled={loading}
          className="flex items-center gap-2 rounded-xl border border-white/5 bg-white/[0.03] px-3.5 py-2 text-sm font-medium text-zinc-300 transition-colors hover:bg-white/[0.06] disabled:opacity-50"
        >
          {loading ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <RefreshCw className="h-4 w-4" />
          )}
          Refresh
        </button>
      </div>

      {!walletConnected ? (
        <div>
          <div className="flex h-48 flex-col items-center justify-center gap-3 rounded-3xl border border-dashed border-white/5 bg-white/[0.02]">
            <Wallet className="h-10 w-10 text-zinc-700" />
            <p className="text-sm text-zinc-500">Connect your wallet to view your NFTs</p>
            <p className="text-xs text-zinc-600">
              Meanwhile, check out the featured pieces below!
            </p>
          </div>
          <h3 className="mt-8 mb-4 flex items-center gap-2 text-sm font-semibold text-zinc-300">
            Featured NFTs
            <span className="rounded-full border border-orange-500/20 bg-orange-500/10 px-2 py-0.5 text-[10px] font-bold text-orange-400">
              HOT SELL
            </span>
          </h3>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {SHOWCASE_NFTs.map((nft) => (
              <NFTCard
                key={nft.tokenId}
                nft={nft}
                showOwner={false}
                onBuy={simulateShowcasePurchase}
              />
            ))}
          </div>
        </div>
      ) : loading && nfts.length === 0 ? (
        <div className="flex h-64 items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-emerald-500" />
        </div>
      ) : nfts.length === 0 ? (
        <div className="flex h-64 flex-col items-center justify-center gap-3 rounded-3xl border border-dashed border-white/5 bg-white/[0.02]">
          <ImageOff className="h-10 w-10 text-zinc-700" />
          <p className="text-sm text-zinc-500">You don't own any NFTs yet</p>
          <p className="text-xs text-zinc-600">Head to the Mint page to create your first one!</p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {sorted.map((nft) => (
            <NFTCard key={nft.tokenId} nft={nft} showOwner />
          ))}
        </div>
      )}
    </div>
  );
}

import { useMemo } from "react";
import { NFTCard } from "./NFTCard";
import { RefreshCw, Loader2, Flame } from "lucide-react";
import type { NFT } from "@/contracts/web3Service";
import { SHOWCASE_NFTs, simulateShowcasePurchase } from "@/data/showcaseNFTs";

type GalleryViewProps = {
  nfts: NFT[];
  loading: boolean;
  onRefresh: () => void;
};

export function GalleryView({ nfts, loading, onRefresh }: GalleryViewProps) {
  const sorted = useMemo(
    () => [...nfts].sort((a, b) => parseInt(b.tokenId, 10) - parseInt(a.tokenId, 10)),
    [nfts],
  );

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-white">NFT Gallery</h2>
          <p className="mt-1 text-sm text-zinc-500">
            All NFTs minted on this contract ({nfts.length} total)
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

      {loading && nfts.length === 0 ? (
        <div className="flex h-64 items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-emerald-500" />
        </div>
      ) : nfts.length === 0 ? (
        <div>
          <div className="mb-5 flex items-center gap-2.5 rounded-2xl border border-orange-500/15 bg-orange-500/[0.04] px-4 py-3 text-sm text-zinc-400">
            <Flame className="h-4 w-4 shrink-0 text-orange-400" />
            <span>
              No NFTs minted on this contract yet — here are the featured pieces from the
              collection to get you started!
            </span>
          </div>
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

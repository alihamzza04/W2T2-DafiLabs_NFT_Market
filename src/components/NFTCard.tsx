import { useState } from "react";
import {
  Copy,
  Check,
  User,
  Flame,
  Sparkles,
  BadgePercent,
  ShoppingCart,
  Loader2,
  CheckCircle2,
} from "lucide-react";
import type { NFT } from "@/contracts/web3Service";

type NFTCardProps = {
  nft: NFT;
  showOwner?: boolean;
  /** When provided, renders a demo Buy button that simulates purchasing this NFT */
  onBuy?: (nft: NFT) => void | Promise<void>;
};

type BuyStatus = "idle" | "processing" | "purchased";

function shortenAddress(addr: string): string {
  return `${addr.slice(0, 6)}...${addr.slice(-4)}`;
}

/** Computes the discount percentage when an original (pre-discount) price is set */
function discountPercent(price?: string, originalPrice?: string): number | null {
  if (!price || !originalPrice) return null;
  const current = parseFloat(price);
  const original = parseFloat(originalPrice);
  if (!Number.isFinite(current) || !Number.isFinite(original) || original <= 0) return null;
  const pct = Math.round((1 - current / original) * 100);
  return pct > 0 ? pct : null;
}

export function NFTCard({ nft, showOwner = true, onBuy }: NFTCardProps) {
  const [copied, setCopied] = useState(false);
  const [imgError, setImgError] = useState(false);
  const [buyStatus, setBuyStatus] = useState<BuyStatus>("idle");
  const discount = discountPercent(nft.price, nft.originalPrice);
  const hasBadges = Boolean(nft.isNew || nft.isHot);

  const copyAddress = (e: React.MouseEvent) => {
    e.stopPropagation();
    navigator.clipboard.writeText(nft.owner);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleBuy = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!onBuy || buyStatus !== "idle") return;
    setBuyStatus("processing");
    try {
      await onBuy(nft);
      setBuyStatus("purchased");
    } catch {
      setBuyStatus("idle");
    }
  };

  return (
    <div className="group overflow-hidden rounded-2xl border border-white/5 bg-white/[0.02] transition-all hover:border-emerald-500/20 hover:bg-white/[0.04]">
      {/* Image */}
      <div className="relative aspect-square w-full overflow-hidden bg-[#0c0c0f]">
        {nft.image && !imgError ? (
          <img
            src={nft.image}
            alt={nft.name ?? `NFT #${nft.tokenId}`}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
            onError={() => setImgError(true)}
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-zinc-700">
            <span className="text-3xl font-bold">#{nft.tokenId}</span>
          </div>
        )}

        {/* Token ID */}
        <div className="absolute top-3 left-3 rounded-lg bg-black/60 px-2.5 py-1 text-xs font-semibold text-white backdrop-blur-sm">
          #{nft.tokenId}
        </div>

        {/* NEW / HOT SELL badges */}
        {hasBadges && (
          <div className="absolute top-3 right-3 flex flex-col items-end gap-1.5">
            {nft.isNew && (
              <span className="flex items-center gap-1 rounded-lg bg-gradient-to-r from-emerald-500 to-teal-500 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-white shadow-lg shadow-emerald-500/30">
                <Sparkles className="h-3 w-3" />
                New
              </span>
            )}
            {nft.isHot && (
              <span className="flex items-center gap-1 rounded-lg bg-gradient-to-r from-orange-500 to-red-500 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-white shadow-lg shadow-orange-500/30">
                <Flame className="h-3 w-3" />
                Hot Sell
              </span>
            )}
          </div>
        )}
      </div>

      {/* Details */}
      <div className="p-4">
        <h3 className="truncate text-sm font-bold text-white">
          {nft.name ?? `Token #${nft.tokenId}`}
        </h3>
        {nft.description && (
          <p className="mt-1 line-clamp-2 text-xs text-zinc-500">
            {nft.description}
          </p>
        )}

        {/* Price + discount */}
        {nft.price && (
          <div className="mt-3 flex items-center gap-2">
            <span className="text-sm font-bold text-white">{nft.price} ETH</span>
            {discount !== null && (
              <>
                <span className="text-xs text-zinc-500 line-through">
                  {nft.originalPrice} ETH
                </span>
                <span className="flex items-center gap-1 rounded-md bg-red-500/15 px-1.5 py-0.5 text-[10px] font-bold text-red-400">
                  <BadgePercent className="h-3 w-3" />
                  -{discount}%
                </span>
              </>
            )}
          </div>
        )}

        {/* Demo Buy button */}
        {onBuy && (
          <button
            type="button"
            onClick={handleBuy}
            disabled={buyStatus !== "idle"}
            className={`mt-3 flex w-full items-center justify-center gap-2 rounded-xl py-2.5 text-sm font-semibold transition-all ${
              buyStatus === "purchased"
                ? "cursor-default bg-emerald-500/15 text-emerald-400 ring-1 ring-emerald-500/30"
                : "bg-gradient-to-r from-emerald-500 to-teal-600 text-white shadow-lg shadow-emerald-500/20 hover:shadow-emerald-500/30 hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60"
            }`}
          >
            {buyStatus === "processing" ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Processing...
              </>
            ) : buyStatus === "purchased" ? (
              <>
                <CheckCircle2 className="h-4 w-4" />
                Purchased!
              </>
            ) : (
              <>
                <ShoppingCart className="h-4 w-4" />
                Buy for {nft.price ?? "0"} ETH
              </>
            )}
          </button>
        )}

        {showOwner && (
          <div className="mt-3 flex items-center justify-between border-t border-white/5 pt-3">
            <div className="flex items-center gap-1.5 text-xs text-zinc-500">
              <User className="h-3 w-3" />
              <span className="font-mono">{shortenAddress(nft.owner)}</span>
            </div>
            <button
              onClick={copyAddress}
              className="rounded-md p-1 text-zinc-500 transition-colors hover:bg-white/5 hover:text-emerald-400"
              title="Copy address"
            >
              {copied ? (
                <Check className="h-3.5 w-3.5 text-emerald-400" />
              ) : (
                <Copy className="h-3.5 w-3.5" />
              )}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

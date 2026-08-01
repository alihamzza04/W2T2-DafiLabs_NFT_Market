import { useMemo } from "react";
import { Activity as ActivityIcon, RefreshCw, Loader2, Inbox } from "lucide-react";
import type { NFT } from "@/contracts/web3Service";

type ActivityViewProps = {
  nfts: NFT[];
  loading: boolean;
  onRefresh: () => void;
};

function shortenAddress(addr: string): string {
  return `${addr.slice(0, 8)}...${addr.slice(-6)}`;
}

export function ActivityView({ nfts, loading, onRefresh }: ActivityViewProps) {
  const sorted = useMemo(
    () => [...nfts].sort((a, b) => parseInt(b.tokenId, 10) - parseInt(a.tokenId, 10)),
    [nfts],
  );

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-white">Activity</h2>
          <p className="mt-1 text-sm text-zinc-500">
            Recent minting activity on this contract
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
        <div className="flex h-64 flex-col items-center justify-center gap-3 rounded-3xl border border-dashed border-white/5 bg-white/[0.02]">
          <Inbox className="h-10 w-10 text-zinc-700" />
          <p className="text-sm text-zinc-500">No activity yet</p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-white/5 bg-white/[0.02]">
          <table className="w-full">
            <thead>
              <tr className="border-b border-white/5 text-left text-xs uppercase tracking-wider text-zinc-500">
                <th className="px-5 py-3.5 font-medium">Event</th>
                <th className="px-5 py-3.5 font-medium">Token</th>
                <th className="hidden px-5 py-3.5 font-medium sm:table-cell">Name</th>
                <th className="px-5 py-3.5 font-medium">Owner</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {sorted.map((nft) => (
                <tr
                  key={nft.tokenId}
                  className="transition-colors hover:bg-white/[0.02]"
                >
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-2">
                      <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-500/10">
                        <ActivityIcon className="h-3.5 w-3.5 text-emerald-400" />
                      </div>
                      <span className="text-sm font-medium text-white">Mint</span>
                    </div>
                  </td>
                  <td className="px-5 py-4">
                    <span className="text-sm font-mono text-zinc-300">#{nft.tokenId}</span>
                  </td>
                  <td className="hidden px-5 py-4 sm:table-cell">
                    <div className="flex items-center gap-3">
                      {nft.image && (
                        <img
                          src={nft.image}
                          alt={nft.name ?? `NFT #${nft.tokenId}`}
                          className="h-9 w-9 shrink-0 rounded-lg object-cover"
                        />
                      )}
                      <span className="text-sm text-zinc-400">
                        {nft.name ?? "Unnamed"}
                      </span>
                    </div>
                  </td>
                  <td className="px-5 py-4">
                    <span className="font-mono text-xs text-zinc-500">
                      {shortenAddress(nft.owner)}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

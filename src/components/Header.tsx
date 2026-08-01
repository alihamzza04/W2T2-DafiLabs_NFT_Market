import { Menu, Wifi, CheckCircle2, AlertCircle, Loader2, Wallet } from "lucide-react";
import type { WalletState } from "@/contracts/web3Service";

type HeaderProps = {
  wallet: WalletState;
  correctNetwork: boolean;
  isConnecting: boolean;
  onConnect: () => void;
  onSwitchNetwork: () => void;
  onToggleMobile: () => void;
};

function shortenAddress(addr: string): string {
  return `${addr.slice(0, 6)}...${addr.slice(-4)}`;
}

export function Header({
  wallet,
  correctNetwork,
  isConnecting,
  onConnect,
  onSwitchNetwork,
  onToggleMobile,
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-20 border-b border-white/5 bg-[#0c0c0f]/80 backdrop-blur-xl">
      <div className="flex items-center justify-between px-4 py-3.5 sm:px-6">
        {/* Mobile menu button */}
        <button
          onClick={onToggleMobile}
          className="rounded-lg p-2 text-zinc-400 hover:bg-white/5 hover:text-white lg:hidden"
        >
          <Menu className="h-5 w-5" />
        </button>

        {/* Network status */}
        <div className="hidden items-center gap-3 sm:flex">
          {wallet.isConnected && (
            <div
              className={`flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-medium ${
                correctNetwork
                  ? "bg-emerald-500/10 text-emerald-400"
                  : "bg-amber-500/10 text-amber-400"
              }`}
            >
              {correctNetwork ? (
                <CheckCircle2 className="h-3.5 w-3.5" />
              ) : (
                <AlertCircle className="h-3.5 w-3.5" />
              )}
              <span>
                {correctNetwork ? "Anvil Local" : "Wrong Network"}
              </span>
            </div>
          )}
          <div className="flex items-center gap-1.5 text-xs text-zinc-500">
            <Wifi className="h-3.5 w-3.5" />
            <span>Chain ID: 31337</span>
          </div>
        </div>

        {/* Wallet */}
        <div className="flex items-center gap-3">
          {!wallet.isConnected ? (
            <button
              onClick={onConnect}
              disabled={isConnecting}
              className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 px-4 py-2 text-sm font-semibold text-white shadow-lg shadow-emerald-500/20 transition-all hover:shadow-emerald-500/30 hover:brightness-110 disabled:opacity-50"
            >
              {isConnecting ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Wallet className="h-4 w-4" />
              )}
              <span>{isConnecting ? "Connecting..." : "Connect Wallet"}</span>
            </button>
          ) : (
            <div className="flex items-center gap-2.5 rounded-xl border border-white/5 bg-white/[0.03] py-1.5 pl-3 pr-1.5">
              <div className="flex flex-col items-end">
                <span className="text-xs font-medium text-white">
                  {shortenAddress(wallet.account ?? "")}
                </span>
                <span className="text-[10px] text-zinc-500">
                  {parseFloat(wallet.balance).toFixed(4)} ETH
                </span>
              </div>
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-emerald-400 to-teal-600">
                <Wallet className="h-3.5 w-3.5 text-white" />
              </div>
            </div>
          )}

          {!correctNetwork && wallet.isConnected && (
            <button
              onClick={onSwitchNetwork}
              className="rounded-xl border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-xs font-semibold text-amber-400 transition-colors hover:bg-amber-500/20"
            >
              Switch Network
            </button>
          )}
        </div>
      </div>
    </header>
  );
}

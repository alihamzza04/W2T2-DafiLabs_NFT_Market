import { Sparkles, LayoutGrid, Wallet, Activity, Github, X } from "lucide-react";

export type View = "mint" | "collection" | "gallery" | "activity";

type SidebarProps = {
  current: View;
  onNavigate: (view: View) => void;
  ownedCount: number;
  totalCount: number;
  mobileOpen: boolean;
  onCloseMobile: () => void;
};

const NAV_ITEMS: { id: View; label: string; icon: typeof Sparkles }[] = [
  { id: "mint", label: "Mint NFT", icon: Sparkles },
  { id: "collection", label: "My NFTs", icon: LayoutGrid },
  { id: "gallery", label: "Gallery", icon: Wallet },
  { id: "activity", label: "Activity", icon: Activity },
];

export function Sidebar({
  current,
  onNavigate,
  ownedCount,
  totalCount,
  mobileOpen,
  onCloseMobile,
}: SidebarProps) {
  return (
    <>
      {/* Mobile overlay */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/60 backdrop-blur-sm lg:hidden"
          onClick={onCloseMobile}
        />
      )}

      <aside
        className={`fixed lg:sticky top-0 left-0 z-40 h-screen w-64 shrink-0 border-r border-white/5 bg-[#0c0c0f] transition-transform duration-300 lg:translate-x-0 ${
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex h-full flex-col">
          {/* Logo */}
          <div className="flex items-center justify-between px-6 py-5">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-400 to-teal-600 shadow-lg shadow-emerald-500/20">
                <Sparkles className="h-5 w-5 text-white" />
              </div>
              <span className="text-lg font-bold text-white">Mintify</span>
            </div>
            <button
              onClick={onCloseMobile}
              className="rounded-lg p-1.5 text-zinc-400 hover:bg-white/5 hover:text-white lg:hidden"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Nav */}
          <nav className="flex-1 space-y-1 px-3 py-4">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = current === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    onNavigate(item.id);
                    onCloseMobile();
                  }}
                  className={`group flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all ${
                    active
                      ? "bg-gradient-to-r from-emerald-500/15 to-teal-500/10 text-emerald-400"
                      : "text-zinc-400 hover:bg-white/5 hover:text-white"
                  }`}
                >
                  <Icon
                    className={`h-4 w-4 ${
                      active ? "text-emerald-400" : "text-zinc-500 group-hover:text-zinc-300"
                    }`}
                  />
                  <span>{item.label}</span>
                  {active && (
                    <span className="ml-auto h-1.5 w-1.5 rounded-full bg-emerald-400" />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Stats */}
          <div className="px-3 pb-3">
            <div className="space-y-2 rounded-2xl border border-white/5 bg-white/[0.02] p-4">
              <div className="flex items-center justify-between text-xs">
                <span className="text-zinc-500">Your NFTs</span>
                <span className="font-semibold text-white">{ownedCount}</span>
              </div>
              <div className="h-px bg-white/5" />
              <div className="flex items-center justify-between text-xs">
                <span className="text-zinc-500">Total Minted</span>
                <span className="font-semibold text-white">{totalCount}</span>
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="border-t border-white/5 px-6 py-4">
            <a
              href="https://github.com"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 text-xs text-zinc-500 transition-colors hover:text-zinc-300"
            >
              <Github className="h-4 w-4" />
              <span>View on GitHub</span>
            </a>
          </div>
        </div>
      </aside>
    </>
  );
}

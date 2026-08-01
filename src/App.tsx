import { useState, useCallback } from "react";
import { useWallet } from "@/hooks/useWallet";
import { useNFTCollection } from "@/hooks/useNFTCollection";
import { Sidebar, type View } from "@/components/Sidebar";
import { Header } from "@/components/Header";
import { MintForm } from "@/components/MintForm";
import { GalleryView } from "@/components/GalleryView";
import { CollectionView } from "@/components/CollectionView";
import { ActivityView } from "@/components/ActivityView";

function App() {
  const [view, setView] = useState<View>("mint");
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  const { wallet, web3, correctNetwork, isConnecting, connect, switchNetwork } = useWallet();
  const {
    ownedNFTs,
    allNFTs,
    loading,
    mintStatus,
    mintError,
    lastMintedTokenId,
    mint,
    refresh,
  } = useNFTCollection(web3, wallet.account);

  const handleNavigate = useCallback((v: View) => setView(v), []);

  return (
    <div className="flex min-h-screen bg-[#08080a] text-white">
      <Sidebar
        current={view}
        onNavigate={handleNavigate}
        ownedCount={ownedNFTs.length}
        totalCount={allNFTs.length}
        mobileOpen={mobileSidebarOpen}
        onCloseMobile={() => setMobileSidebarOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <Header
          wallet={wallet}
          correctNetwork={correctNetwork}
          isConnecting={isConnecting}
          onConnect={connect}
          onSwitchNetwork={switchNetwork}
          onToggleMobile={() => setMobileSidebarOpen((v) => !v)}
        />

        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-7xl">
            {view === "mint" && (
              <MintForm
                onMint={mint}
                mintStatus={mintStatus}
                mintError={mintError}
                lastMintedTokenId={lastMintedTokenId}
                walletConnected={wallet.isConnected}
                correctNetwork={correctNetwork}
              />
            )}
            {view === "collection" && (
              <CollectionView
                nfts={ownedNFTs}
                loading={loading}
                onRefresh={refresh}
                walletConnected={wallet.isConnected}
              />
            )}
            {view === "gallery" && (
              <GalleryView nfts={allNFTs} loading={loading} onRefresh={refresh} />
            )}
            {view === "activity" && (
              <ActivityView nfts={allNFTs} loading={loading} onRefresh={refresh} />
            )}
          </div>
        </main>
      </div>
    </div>
  );
}

export default App;

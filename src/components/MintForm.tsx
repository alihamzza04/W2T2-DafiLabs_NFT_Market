import { useRef, useState, useEffect } from "react";
import { Image as ImageIcon, Sparkles, Loader2, CheckCircle2, AlertCircle, Upload, Link2 } from "lucide-react";
import type { MintStatus } from "@/hooks/useNFTCollection";

type MintFormProps = {
  onMint: (name: string, description: string, image: string) => Promise<boolean>;
  mintStatus: MintStatus;
  mintError: string | null;
  lastMintedTokenId: string | null;
  walletConnected: boolean;
  correctNetwork: boolean;
};

type ImageMode = "url" | "upload";

const CRYSTALLINE_MONKEY = {
  name: "Crystalline Monkey",
  description:
    "A rare simian crystallized in the digital forge — every hair fused into living crystal that refracts the light of the Anvil sky.",
  image: "/crystalline_monkey.webp",
};

const SAMPLE_NFTS = [
  CRYSTALLINE_MONKEY,
  { name: "Gorilla Spider #1", description: "A primal hybrid creature forged in the digital jungle — part gorilla, part arachnid, all legend.", image: "/gorillaspider_nft_portrait.webp" },
  { name: "Cyber Monkey #1", description: "A neon-enhanced simian from the cyber streets, wired with augmented chrome.", image: "/cyber_monkey_nft.webp" },
  { name: "Cyberpunk Fox Astronaut", description: "A chrome-plated fox suited up for the outer orbit — neon lights, zero gravity, maximum style.", image: "/cyberpunk_fox_astronaut.webp" },
  { name: "Electric Upchuck", description: "A live-wire persona crackling with static energy — unpredictable, unhinged, unforgettable.", image: "/electric_upchuck_pfp.webp" },
  { name: "Ghosty Goop", description: "A translucent blob that drifted in from the aether — spooky, squishy and one of a kind.", image: "/ghosty_goop_nft.webp" },
];

export function MintForm({
  onMint,
  mintStatus,
  mintError,
  lastMintedTokenId,
  walletConnected,
  correctNetwork,
}: MintFormProps) {
  // Default the mint form to the bundled Crystalline Monkey so the preview
  // shows an actual NFT instead of an empty placeholder on first load.
  const [name, setName] = useState(CRYSTALLINE_MONKEY.name);
  const [description, setDescription] = useState(CRYSTALLINE_MONKEY.description);
  const [imageUrl, setImageUrl] = useState(CRYSTALLINE_MONKEY.image);
  const [imageMode, setImageMode] = useState<ImageMode>("url");
  const [uploadedImage, setUploadedImage] = useState<string | null>(null);
  const [uploadFileName, setUploadFileName] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const canMint =
    walletConnected &&
    correctNetwork &&
    mintStatus !== "pending" &&
    name.trim().length > 0 &&
    description.trim().length > 0 &&
    ((imageMode === "url" && imageUrl.trim().length > 0) ||
      (imageMode === "upload" && uploadedImage !== null));

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadFileName(file.name);
    const reader = new FileReader();
    reader.onload = () => setUploadedImage(reader.result as string);
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const image = imageMode === "url" ? imageUrl.trim() : uploadedImage ?? "";
    if (!image || !name.trim() || !description.trim()) return;
    await onMint(name.trim(), description.trim(), image);
  };

  const handleReset = () => {
    setName(CRYSTALLINE_MONKEY.name);
    setDescription(CRYSTALLINE_MONKEY.description);
    setImageUrl(CRYSTALLINE_MONKEY.image);
    setImageMode("url");
    setUploadedImage(null);
    setUploadFileName(null);
  };

  const fillSample = (sample: typeof SAMPLE_NFTS[0]) => {
    setName(sample.name);
    setDescription(sample.description);
    setImageUrl(sample.image);
    setImageMode("url");
    setUploadedImage(null);
  };

  const previewImage = imageMode === "url" ? imageUrl : uploadedImage ?? "";

  useEffect(() => {
    if (mintStatus === "success") {
      const timer = setTimeout(() => handleReset(), 500);
      return () => clearTimeout(timer);
    }
  }, [mintStatus]);

  const disabled = !walletConnected || !correctNetwork;

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_380px]">
      {/* Form */}
      <div className="rounded-3xl border border-white/5 bg-white/[0.02] p-6 sm:p-8">
        <div className="mb-6">
          <h2 className="text-xl font-bold text-white">Create New NFT</h2>
          <p className="mt-1 text-sm text-zinc-500">
            Fill in the details below and mint your NFT directly to the blockchain.
          </p>
        </div>

        {/* Sample buttons */}
        <div className="mb-6 flex flex-wrap gap-2">
          <span className="flex items-center text-xs text-zinc-500">Quick fill:</span>
          {SAMPLE_NFTS.map((s, i) => (
            <button
              key={i}
              type="button"
              onClick={() => fillSample(s)}
              className="rounded-lg border border-white/5 bg-white/[0.03] px-2.5 py-1 text-xs text-zinc-400 transition-colors hover:border-emerald-500/30 hover:text-emerald-400"
            >
              {s.name}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Name */}
          <div>
            <label className="mb-1.5 block text-sm font-medium text-zinc-300">
              NFT Name <span className="text-emerald-400">*</span>
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              disabled={disabled}
              placeholder="My Awesome NFT"
              className="w-full rounded-xl border border-white/5 bg-[#0c0c0f] px-4 py-3 text-sm text-white placeholder:text-zinc-600 transition-colors focus:border-emerald-500/40 focus:outline-none disabled:opacity-40"
            />
          </div>

          {/* Description */}
          <div>
            <label className="mb-1.5 block text-sm font-medium text-zinc-300">
              Description <span className="text-emerald-400">*</span>
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              disabled={disabled}
              rows={3}
              placeholder="Describe your NFT..."
              className="w-full resize-none rounded-xl border border-white/5 bg-[#0c0c0f] px-4 py-3 text-sm text-white placeholder:text-zinc-600 transition-colors focus:border-emerald-500/40 focus:outline-none disabled:opacity-40"
            />
          </div>

          {/* Image */}
          <div>
            <label className="mb-2 block text-sm font-medium text-zinc-300">
              Image <span className="text-emerald-400">*</span>
            </label>
            <div className="mb-3 flex gap-2">
              <button
                type="button"
                onClick={() => setImageMode("url")}
                className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                  imageMode === "url"
                    ? "bg-emerald-500/15 text-emerald-400"
                    : "bg-white/[0.03] text-zinc-400 hover:text-white"
                }`}
              >
                <Link2 className="h-3.5 w-3.5" />
                Image URL
              </button>
              <button
                type="button"
                onClick={() => setImageMode("upload")}
                className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                  imageMode === "upload"
                    ? "bg-emerald-500/15 text-emerald-400"
                    : "bg-white/[0.03] text-zinc-400 hover:text-white"
                }`}
              >
                <Upload className="h-3.5 w-3.5" />
                Upload File
              </button>
            </div>

            {imageMode === "url" ? (
              <input
                type="text"
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                disabled={disabled}
                placeholder="https://example.com/image.png"
                className="w-full rounded-xl border border-white/5 bg-[#0c0c0f] px-4 py-3 text-sm text-white placeholder:text-zinc-600 transition-colors focus:border-emerald-500/40 focus:outline-none disabled:opacity-40"
              />
            ) : (
              <div
                onClick={() => !disabled && fileInputRef.current?.click()}
                className={`flex cursor-pointer items-center gap-3 rounded-xl border border-dashed border-white/10 bg-[#0c0c0f] px-4 py-4 text-sm transition-colors hover:border-emerald-500/30 ${
                  disabled ? "cursor-not-allowed opacity-40" : ""
                }`}
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-white/5">
                  <Upload className="h-5 w-5 text-zinc-400" />
                </div>
                <div>
                  <p className="text-white">{uploadFileName ?? "Click to upload"}</p>
                  <p className="text-xs text-zinc-500">PNG, JPG, GIF up to 2MB</p>
                </div>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="hidden"
                />
              </div>
            )}
          </div>

          {/* Error / Success messages */}
          {mintStatus === "error" && mintError && (
            <div className="flex items-start gap-2.5 rounded-xl border border-red-500/20 bg-red-500/10 p-3.5 text-sm text-red-300">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{mintError}</span>
            </div>
          )}
          {mintStatus === "success" && lastMintedTokenId && (
            <div className="flex items-start gap-2.5 rounded-xl border border-emerald-500/20 bg-emerald-500/10 p-3.5 text-sm text-emerald-300">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
              <span>
                NFT minted successfully! Token ID: <strong>#{lastMintedTokenId}</strong>
              </span>
            </div>
          )}

          {/* Submit */}
          <button
            type="submit"
            disabled={!canMint}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 py-3.5 text-sm font-semibold text-white shadow-lg shadow-emerald-500/20 transition-all hover:shadow-emerald-500/30 hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-40"
          >
            {mintStatus === "pending" ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Transaction Pending...
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4" />
                Mint NFT
              </>
            )}
          </button>

          {!walletConnected && (
            <p className="text-center text-xs text-zinc-500">
              Connect your wallet to start minting
            </p>
          )}
          {walletConnected && !correctNetwork && (
            <p className="text-center text-xs text-amber-400">
              Switch to the Anvil Local network (Chain ID: 31337) to mint
            </p>
          )}
        </form>
      </div>

      {/* Preview */}
      <div className="lg:sticky lg:top-24 lg:self-start">
        <div className="overflow-hidden rounded-3xl border border-white/5 bg-white/[0.02]">
          <div className="aspect-square w-full bg-[#0c0c0f]">
            {previewImage ? (
              <img
                src={previewImage}
                alt="NFT Preview"
                className="h-full w-full object-cover"
                onError={(e) => {
                  (e.target as HTMLImageElement).style.display = "none";
                }}
              />
            ) : (
              <div className="flex h-full w-full flex-col items-center justify-center gap-3 text-zinc-600">
                <ImageIcon className="h-12 w-12" />
                <span className="text-sm">Image preview</span>
              </div>
            )}
          </div>
          <div className="p-5">
            <h3 className="truncate text-base font-bold text-white">
              {name || "Untitled NFT"}
            </h3>
            <p className="mt-1 line-clamp-2 text-sm text-zinc-500">
              {description || "No description yet."}
            </p>
            <div className="mt-4 space-y-2 border-t border-white/5 pt-4">
              <div className="flex items-center justify-between text-xs">
                <span className="text-zinc-500">Network</span>
                <span className="font-medium text-zinc-300">Anvil Local</span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-zinc-500">Standard</span>
                <span className="font-medium text-zinc-300">ERC-721</span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-zinc-500">Mint Cost</span>
                <span className="font-medium text-emerald-400">Free</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

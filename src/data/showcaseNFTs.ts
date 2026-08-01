import type { NFT } from "@/contracts/web3Service";

/**
 * Curated showcase NFTs displayed in the Gallery and My NFTs tabs when
 * there is no on-chain data yet (or before the wallet is connected).
 * These use the bundled images from /public so the app always shows
 * marketplace details (price, discount, NEW, HOT SELL) out of the box.
 */
export const SHOWCASE_NFTs: NFT[] = [
  {
    tokenId: "1",
    owner: "",
    tokenURI: "",
    name: "Cyberpunk Fox Astronaut",
    description:
      "A chrome-plated fox suited up for the outer orbit — neon lights, zero gravity, maximum style.",
    image: "/cyberpunk_fox_astronaut.webp",
    price: "0.45",
    originalPrice: "0.60",
    isNew: false,
    isHot: true,
  },
  {
    tokenId: "2",
    owner: "",
    tokenURI: "",
    name: "Gorilla Spider #1",
    description:
      "A primal hybrid creature forged in the digital jungle — part gorilla, part arachnid, all legend.",
    image: "/gorillaspider_nft_portrait.webp",
    price: "0.12",
    originalPrice: "0.15",
    isNew: false,
    isHot: false,
  },
  {
    tokenId: "3",
    owner: "",
    tokenURI: "",
    name: "Crystalline Monkey",
    description:
      "A rare simian crystallized in the digital forge — every hair fused into living crystal.",
    image: "/crystalline_monkey.webp",
    price: "0.28",
    originalPrice: "0.40",
    isNew: true,
    isHot: false,
  },
  {
    tokenId: "4",
    owner: "",
    tokenURI: "",
    name: "Electric Upchuck",
    description:
      "A live-wire persona crackling with static energy — unpredictable, unhinged, unforgettable.",
    image: "/electric_upchuck_pfp.webp",
    price: "0.09",
    originalPrice: "0.12",
    isNew: true,
    isHot: false,
  },
  {
    tokenId: "5",
    owner: "",
    tokenURI: "",
    name: "Ghosty Goop",
    description:
      "A translucent blob that drifted in from the aether — spooky, squishy and one of a kind.",
    image: "/ghosty_goop_nft.webp",
    price: "0.06",
    originalPrice: "0.08",
    isNew: true,
    isHot: true,
  },
  {
    tokenId: "6",
    owner: "",
    tokenURI: "",
    name: "Cyber Monkey #1",
    description:
      "A neon-enhanced simian from the cyber streets, wired with augmented chrome.",
    image: "/cyber_monkey_nft.webp",
    price: "0.18",
    originalPrice: "0.25",
    isNew: false,
    isHot: true,
  },
];

/**
 * Simulates purchasing a showcase NFT in the demo. Resolves after a short
 * delay to mimic a blockchain transaction. A zero-parameter function is
 * assignable to NFTCard's onBuy handler, so no nft arg is needed.
 */
export function simulateShowcasePurchase(): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, 1200));
}

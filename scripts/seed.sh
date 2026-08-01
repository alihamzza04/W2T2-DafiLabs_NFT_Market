#!/usr/bin/env bash
# Deploys MintifyNFT to a running anvil instance and pre-mints the six
# bundled NFT images (in /public) to Anvil's first test account so the
# demo shows populated Gallery/My NFTs with marketplace details
# (price, discount, NEW / HOT SELL).
#
# The script is idempotent: it only mints the bundled tokens that are
# still missing (based on total supply), so contracts seeded with the
# older 2-token version also receive the newly added images.
#
# Prerequisites: `anvil` running on http://127.0.0.1:8545
set -euo pipefail

RPC_URL="http://127.0.0.1:8545"
PRIVATE_KEY="0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80"
CONTRACT_ADDRESS="0x5FbDB2315678afecb367f032d93F642f64180aa3"

# Default contract address that Anvil produces for the first deployment.
# If a contract is already deployed at that address, skip re-deploying so
# the seed is idempotent (won't reset existing tokens).
EXISTING=$(cast code "$CONTRACT_ADDRESS" --rpc-url "$RPC_URL" 2>/dev/null || true)

if [ "$EXISTING" = "0x" ] || [ -z "$EXISTING" ]; then
  echo ">> Deploying MintifyNFT..."
  (
    cd "$(dirname "$0")/../contracts"
    PRIVATE_KEY="$PRIVATE_KEY" forge script script/Deploy.s.sol \
      --rpc-url "$RPC_URL" \
      --broadcast \
      --quiet
  )
  echo ">> Deployed at $CONTRACT_ADDRESS"
else
  echo ">> Contract already deployed at $CONTRACT_ADDRESS — skipping deploy"
fi

# The six bundled NFT images with their marketplace details.
# Format: name|description|image|price|originalPrice|isNew|isHot
# originalPrice "" means no discount.
SEED_NFTS=(
  "Gorilla Spider #1|A primal hybrid creature forged in the digital jungle - part gorilla, part arachnid, all legend.|/gorillaspider_nft_portrait.webp|0.12|0.15|false|false"
  "Cyber Monkey #1|A neon-enhanced simian from the cyber streets, wired with augmented chrome.|/cyber_monkey_nft.webp|0.18|0.25|false|true"
  "Crystalline Monkey|A rare simian crystallized in the digital forge - every hair fused into living crystal.|/crystalline_monkey.webp|0.28|0.40|true|false"
  "Cyberpunk Fox Astronaut|A chrome-plated fox suited up for the outer orbit - neon lights, zero gravity, maximum style.|/cyberpunk_fox_astronaut.webp|0.45|0.60|false|true"
  "Electric Upchuck|A live-wire persona crackling with static energy - unpredictable, unhinged, unforgettable.|/electric_upchuck_pfp.webp|0.09|0.12|true|false"
  "Ghosty Goop|A translucent blob that drifted in from the aether - spooky, squishy and one of a kind.|/ghosty_goop_nft.webp|0.06|0.08|true|true"
)

mint_nft() {
  local name="$1"
  local description="$2"
  local image="$3"
  local price="$4"
  local original_price="$5"
  local is_new="$6"
  local is_hot="$7"
  local uri
  uri="data:application/json;base64,$(printf '{"name":"%s","description":"%s","image":"%s","price":"%s","originalPrice":"%s","isNew":%s,"isHot":%s}' "$name" "$description" "$image" "$price" "$original_price" "$is_new" "$is_hot" | base64 -w0)"
  cast send "$CONTRACT_ADDRESS" 'mint(string)(uint256)' "$uri" \
    --private-key "$PRIVATE_KEY" \
    --rpc-url "$RPC_URL" >/dev/null
  echo ">> Minted: $name ($image)"
}

TOTAL=6
SUPPLY=$(cast call "$CONTRACT_ADDRESS" 'totalSupply()(uint256)' --rpc-url "$RPC_URL")
echo ">> Current total supply: $SUPPLY"

# Seed tokens are minted in order starting at token id 1, so token id N
# corresponds to SEED_NFTS[N-1]. Mint any bundled tokens still missing.
MINTED=0
for ((i = 0; i < TOTAL; i++)); do
  token_id=$((i + 1))
  if [ "$SUPPLY" -lt "$token_id" ]; then
    IFS='|' read -r name description image price original_price is_new is_hot <<< "${SEED_NFTS[$i]}"
    mint_nft "$name" "$description" "$image" "$price" "$original_price" "$is_new" "$is_hot"
    MINTED=$((MINTED + 1))
  fi
done

if [ "$MINTED" -eq 0 ]; then
  echo ">> All $TOTAL bundled NFTs already minted — nothing to do"
fi

echo ">> Done. Total supply is now: $(cast call "$CONTRACT_ADDRESS" 'totalSupply()(uint256)' --rpc-url "$RPC_URL")"

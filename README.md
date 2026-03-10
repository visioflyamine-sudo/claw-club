# 🦞 CLAW CLUB

**3,000 unique NFTs on Solana**  
Bored Ape style meets ocean vibes 🌊

---

## 🎯 Quick Overview

- **Supply:** 3,000 NFTs
- **Blockchain:** Solana
- **Price:** 0.1 SOL
- **Traits:** 36+ unique variations
- **Rarities:** 4 tiers (40% / 30% / 25% / 5%)

---

## 🦞 The Tiers

### 🦞 Classic Red Lobster (40%)
The OG. Red lobster with gold chains, captain hat, and that iconic cigare.

### 🦀 Blue Crab Gangster (30%)
Electric blue crab with bandana and robotic claws. Street vibes.

### 👑 Purple Lobster Luxury (25%)
Royal purple lobster with monocle, crown, and bow tie. Sophisticated.

### 🌈 Rainbow Lobster Legendary (5%)
Holographic rainbow effect, VR headset, laser eyes. Ultra rare.

---

## 🎨 Generation

Built from **36+ trait combinations:**
- 7 body colors
- 8 backgrounds
- 12+ headwear
- 15+ accessories
- 4 special effects

**= 10,080+ possible combinations**  
Only 3,000 will be minted. Each one unique.

---

## 🛠️ Tech Stack

- **Smart Contract:** Anchor (Solana)
- **Storage:** Filebase (IPFS/Arweave)
- **Metadata:** Metaplex Standard
- **Generation:** Node.js + ImageMagick

---

## 📦 Repository Structure

```
claw-club/
├── README.md              # This file
├── PROJECT.md             # Full specifications
├── contracts/             # Anchor smart contract
│   └── programs/claw-club/src/lib.rs
├── scripts/               # Generation & deployment scripts
│   ├── generate_nfts.js
│   ├── compress_images.js
│   ├── upload_to_filebase.js
│   └── generate_metadata.js
├── grids/                 # Source images from ChatGPT
├── output_nfts/           # Generated 3000 NFTs
├── compressed_nfts/       # Compressed for upload
└── docs/                  # Additional documentation
    ├── DEPLOYMENT.md
    ├── QUICK_START.md
    └── TODO.md
```

---

## 🚀 Quick Start

### Prerequisites
- Node.js v18+
- Solana CLI
- Anchor Framework
- ImageMagick

### Setup
```bash
# Clone repo
git clone <repo-url>
cd claw-club

# Install dependencies
npm install

# Generate NFTs (after getting grids from ChatGPT)
node scripts/generate_nfts.js

# Compress images
node scripts/compress_images.js

# Upload to Filebase
node scripts/upload_to_filebase.js

# Deploy contract (devnet)
anchor build
anchor deploy --provider.cluster devnet
```

---

## 📋 Roadmap

- [x] Concept & specs
- [x] Smart contract development
- [ ] Art generation (ChatGPT grids)
- [ ] Image processing & upload
- [ ] Devnet deployment & testing
- [ ] Mainnet deployment
- [ ] Marketing & community
- [ ] PUBLIC MINT! 🔥

---

## 💰 Mint Info

**Public Mint:** TBA  
**Price:** 0.1 SOL  
**Supply:** 3,000 NFTs  
**Royalties:** 5%

---

## 🔗 Links

- **Twitter:** [@ClawClubNFT](https://twitter.com/ClawClubNFT) _(coming soon)_
- **Discord:** TBA
- **Website:** TBA

---

## 📝 License

MIT License - Feel free to fork and learn!

---

**Built with 🦞 by Amine**  
"JE SUIS FULL MOTIVATED!" 🔥

**SHIP IT!** 🚀

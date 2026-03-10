# 🦞 CLAW CLUB - TODO

**Last Updated:** 10 Mars 2026, 21:40 UTC  
**Reconstruction:** #3 🔥

---

## 🎯 NEXT STEPS (Priority Order)

### 1️⃣ IMMEDIATE - Art Generation
- [ ] **Amine:** Générer 6 grids via ChatGPT (6x6 = 36 variations)
  - Grid 1: Body colors (7 variations)
  - Grid 2: Backgrounds (8 variations)
  - Grid 3-4: Headwear (12 variations)
  - Grid 5-6: Accessories + special effects (15+4 variations)
- [ ] Sauvegarder grids dans `/grids/` directory
- [ ] Test extraction avec `node scripts/generate_nfts.js`

### 2️⃣ Generation Pipeline
- [ ] Vérifier ImageMagick installé: `convert --version`
- [ ] Installer node dependencies: `npm install`
- [ ] Générer 3000 NFTs: `node scripts/generate_nfts.js`
- [ ] Vérifier output: `ls -1 output_nfts/*.png | wc -l` (should be 3000)

### 3️⃣ Compression & Upload
- [ ] Compresser images: `node scripts/compress_images.js`
- [ ] Vérifier taille: `du -sh compressed_nfts/` (~500MB expected)
- [ ] Upload Filebase: `node scripts/upload_to_filebase.js`
- [ ] Backup URLs: `cat nft_urls.json`

### 4️⃣ Metadata Generation
- [ ] Créer script `generate_metadata.js`
- [ ] Générer 3000 JSON files avec:
  - name, symbol, description
  - image URL (from Filebase)
  - attributes (traits)
- [ ] Upload metadata JSONs to Filebase

### 5️⃣ Smart Contract Deployment
- [ ] Install Anchor: `cargo install --git https://github.com/coral-xyz/anchor anchor-cli --locked`
- [ ] Build contract: `cd contracts && anchor build`
- [ ] Deploy devnet: `anchor deploy --provider.cluster devnet`
- [ ] Test mint (10-20 NFTs)
- [ ] Verify on Solana Explorer

### 6️⃣ Testing Phase
- [ ] Test initialize_collection
- [ ] Test toggle_minting
- [ ] Test mint_nft (multiple times)
- [ ] Test withdraw
- [ ] Verify metadata on-chain
- [ ] Check images load correctly

### 7️⃣ Mainnet Deployment
- [ ] Final audit smart contract
- [ ] Get 2-3 SOL for deployment
- [ ] Deploy to mainnet
- [ ] Initialize collection (3000 max supply, 0.1 SOL price)
- [ ] Enable minting

### 8️⃣ Marketing & Launch
- [ ] Create landing page (simple mint UI)
- [ ] Setup Twitter @ClawClubNFT
- [ ] Create Discord server
- [ ] Prepare launch tweets (28 tweets ready from memory)
- [ ] Community building
- [ ] PUBLIC MINT! 🚀

---

## 🐛 KNOWN ISSUES

### Critical
- [ ] Need to generate art grids (ChatGPT)
- [ ] `.env` file not tracked in git (good for security, but need to backup separately)

### Nice to Have
- [ ] Add whitelist functionality to contract
- [ ] Add rarity distribution logic to generator
- [ ] Create web mint UI
- [ ] Add traits metadata system

---

## 📝 BACKLOG IDEAS

- [ ] Create Twitter bot for announcements
- [ ] Setup Tensor/Magic Eden listings
- [ ] Community rewards program
- [ ] Roadmap V2 (utilities)
- [ ] Merch store
- [ ] Staking/rewards system

---

## ✅ COMPLETED

- [x] **Reconstruction #3** - Complete project structure
- [x] Git repository initialized
- [x] Smart contract (Anchor)
- [x] Generation scripts
- [x] Compression script
- [x] Upload script
- [x] Documentation (PROJECT.md, README.md)
- [x] Directory structure
- [x] Credentials (.env)
- [x] .gitignore (protect secrets + heavy files)

---

## 💡 LESSONS LEARNED

### From Previous Losses
1. **Git commits EARLY and OFTEN** ✅ (doing now!)
2. **Don't commit heavy files** (output_nfts, compressed_nfts in .gitignore)
3. **Backup .env separately** (not in git for security)
4. **Document everything** (this file!)

### Improvements This Time
- ✅ Git repo created FIRST
- ✅ .gitignore configured properly
- ✅ Better file organization
- ✅ Cleaner scripts with error handling

---

## 🎯 SUCCESS METRICS

### Phase 1: Generation (This Week)
- [ ] 3000 unique NFTs generated
- [ ] Images compressed to ~500MB
- [ ] Uploaded to Filebase
- [ ] Metadata complete

### Phase 2: Deployment (Next Week)
- [ ] Devnet tested successfully
- [ ] Mainnet deployed
- [ ] 10+ test mints verified

### Phase 3: Launch (Week 3)
- [ ] Landing page live
- [ ] Twitter + Discord active
- [ ] Public mint enabled
- [ ] First 100 NFTs sold

---

**Note to self:** DON'T lose this again! Commit to GitHub remote ASAP! 🦞🔥

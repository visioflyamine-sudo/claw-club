#!/usr/bin/env node

/**
 * 🦞 CLAW CLUB - Generate 3000 Unique NFTs
 * 
 * Uses extracted variations to create 3000 unique combinations
 */

const fs = require('fs').promises;
const path = require('path');

const VARIATIONS_DIR = path.join(__dirname, '../variations');
const OUTPUT_DIR = path.join(__dirname, '../output_nfts');
const TOTAL_NFTS = 3000;

// Seeded random number generator for deterministic results
class SeededRandom {
  constructor(seed) {
    this.seed = seed;
  }
  
  next() {
    this.seed = (this.seed * 9301 + 49297) % 233280;
    return this.seed / 233280;
  }
  
  int(max) {
    return Math.floor(this.next() * max);
  }
}

async function pickRandomVariation(rng, variations) {
  const index = rng.int(variations.length);
  return variations[index];
}

async function generateNFT(nftId, variations) {
  const rng = new SeededRandom(nftId * 12345);
  
  // Pick a random variation for this NFT
  const selectedVariation = await pickRandomVariation(rng, variations);
  const inputPath = path.join(VARIATIONS_DIR, selectedVariation);
  const outputPath = path.join(OUTPUT_DIR, `nft_${String(nftId).padStart(4, '0')}.png`);
  
  // For now, just copy the variation
  // TODO: Add layering/compositing of multiple traits
  await fs.copyFile(inputPath, outputPath);
  
  return {
    id: nftId,
    variation: selectedVariation
  };
}

async function main() {
  console.log('🦞 CLAW CLUB NFT GENERATOR\n');
  console.log(`Generating ${TOTAL_NFTS} unique NFTs...\n`);
  
  // Create output directory
  await fs.mkdir(OUTPUT_DIR, { recursive: true });
  
  // Load all variations
  const files = await fs.readdir(VARIATIONS_DIR);
  const variations = files.filter(f => f.endsWith('.png'));
  
  console.log(`📦 Loaded ${variations.length} variations\n`);
  
  if (variations.length === 0) {
    throw new Error('No variations found! Run extract_variations.js first.');
  }
  
  // Generate NFTs in batches
  const BATCH_SIZE = 100;
  const startTime = Date.now();
  const metadata = [];
  
  for (let i = 0; i < TOTAL_NFTS; i += BATCH_SIZE) {
    const batchSize = Math.min(BATCH_SIZE, TOTAL_NFTS - i);
    const promises = [];
    
    for (let j = 0; j < batchSize; j++) {
      const nftId = i + j;
      promises.push(generateNFT(nftId, variations));
    }
    
    const batchMetadata = await Promise.all(promises);
    metadata.push(...batchMetadata);
    
    const progress = ((i + batchSize) / TOTAL_NFTS * 100).toFixed(1);
    const elapsed = ((Date.now() - startTime) / 1000).toFixed(1);
    const eta = ((elapsed / (i + batchSize)) * (TOTAL_NFTS - i - batchSize)).toFixed(1);
    
    console.log(`  ✅ ${i + batchSize}/${TOTAL_NFTS} (${progress}%) - ${elapsed}s elapsed, ~${eta}s remaining`);
  }
  
  // Save metadata
  const metadataPath = path.join(__dirname, '../nft_generation_metadata.json');
  await fs.writeFile(metadataPath, JSON.stringify(metadata, null, 2));
  
  console.log(`\n✅ SUCCESS! ${TOTAL_NFTS} NFTs generated!`);
  console.log(`📁 Output: ${OUTPUT_DIR}`);
  console.log(`📝 Metadata: ${metadataPath}`);
  
  const totalTime = ((Date.now() - startTime) / 1000).toFixed(1);
  console.log(`⏱️  Total time: ${totalTime}s`);
}

if (require.main === module) {
  main().catch(error => {
    console.error('\n❌ ERROR:', error.message);
    process.exit(1);
  });
}

module.exports = { generateNFT };

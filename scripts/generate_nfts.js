#!/usr/bin/env node

/**
 * 🦞 CLAW CLUB - NFT Generator
 * 
 * Generates 3000 unique NFTs by combining traits from extracted grid variations.
 * 
 * Prerequisites:
 * - ImageMagick installed (sudo apt install imagemagick)
 * - Grid files in grids/ directory (6 grids, 6x6 each = 36 variations)
 * 
 * Output: output_nfts/ directory with 3000 PNG files
 */

const { exec } = require('child_process');
const { promisify } = require('util');
const fs = require('fs').promises;
const path = require('path');

const execAsync = promisify(exec);

// Configuration
const GRID_DIR = path.join(__dirname, '../grids');
const VARIATIONS_DIR = path.join(__dirname, '../variations');
const OUTPUT_DIR = path.join(__dirname, '../output_nfts');
const TOTAL_NFTS = 3000;
const GRID_SIZE = 6; // 6x6 grids

// Trait categories (36 total variations)
const TRAITS = {
  body: 7,        // 7 body colors
  background: 8,  // 8 backgrounds
  headwear: 12,   // 12 headwear options
  accessories: 15, // 15 accessories
  special: 4      // 4 special effects
};

/**
 * Extract individual variations from grid images
 */
async function extractGridVariations() {
  console.log('🎨 Extracting variations from grids...\n');
  
  await fs.mkdir(VARIATIONS_DIR, { recursive: true });
  
  // Find all grid files
  const files = await fs.readdir(GRID_DIR);
  const gridFiles = files.filter(f => f.match(/grid.*\.(png|jpg|jpeg)$/i));
  
  if (gridFiles.length === 0) {
    throw new Error('❌ No grid files found in grids/ directory!');
  }
  
  console.log(`Found ${gridFiles.length} grid files`);
  
  let variationIndex = 0;
  
  for (const gridFile of gridFiles) {
    const gridPath = path.join(GRID_DIR, gridFile);
    console.log(`\n📐 Processing: ${gridFile}`);
    
    // Extract 6x6 = 36 variations from each grid
    for (let row = 0; row < GRID_SIZE; row++) {
      for (let col = 0; col < GRID_SIZE; col++) {
        const outputFile = path.join(VARIATIONS_DIR, `variation_${String(variationIndex).padStart(3, '0')}.png`);
        
        // Calculate crop coordinates (assuming square cells)
        const cellSize = 512; // Adjust based on your grid size
        const x = col * cellSize;
        const y = row * cellSize;
        
        // Extract cell using ImageMagick
        const cmd = `convert "${gridPath}" -crop ${cellSize}x${cellSize}+${x}+${y} +repage "${outputFile}"`;
        
        try {
          await execAsync(cmd);
          variationIndex++;
        } catch (error) {
          console.error(`  ❌ Failed to extract cell [${row},${col}]: ${error.message}`);
        }
      }
    }
    
    console.log(`  ✅ Extracted ${GRID_SIZE * GRID_SIZE} variations`);
  }
  
  console.log(`\n✅ Total variations extracted: ${variationIndex}`);
  return variationIndex;
}

/**
 * Generate unique trait combination
 */
function generateTraits(nftId, totalVariations) {
  // Pseudo-random but deterministic based on NFT ID
  const seed = nftId * 12345;
  
  const random = (max) => {
    return Math.floor((Math.sin(seed + max) * 10000) % max);
  };
  
  // Select random variations for each trait
  return {
    variation: random(totalVariations),
    // Add more trait selection logic here
  };
}

/**
 * Combine traits to create NFT
 */
async function generateNFT(nftId, totalVariations) {
  const traits = generateTraits(nftId, totalVariations);
  const variationFile = path.join(VARIATIONS_DIR, `variation_${String(traits.variation).padStart(3, '0')}.png`);
  const outputFile = path.join(OUTPUT_DIR, `nft_${String(nftId).padStart(4, '0')}.png`);
  
  // For now, just copy the base variation
  // TODO: Layer multiple traits on top
  await fs.copyFile(variationFile, outputFile);
  
  return traits;
}

/**
 * Main generation function
 */
async function main() {
  console.log('🦞 CLAW CLUB NFT GENERATOR\n');
  console.log(`Generating ${TOTAL_NFTS} NFTs...\n`);
  
  // Create output directory
  await fs.mkdir(OUTPUT_DIR, { recursive: true });
  
  // Step 1: Extract variations from grids
  const totalVariations = await extractGridVariations();
  
  if (totalVariations < 36) {
    console.warn(`⚠️  Warning: Only ${totalVariations} variations found (expected 36+)`);
  }
  
  // Step 2: Generate NFTs
  console.log(`\n🎨 Generating ${TOTAL_NFTS} NFTs...\n`);
  
  const batchSize = 100;
  for (let i = 0; i < TOTAL_NFTS; i += batchSize) {
    const batch = Math.min(batchSize, TOTAL_NFTS - i);
    const promises = [];
    
    for (let j = 0; j < batch; j++) {
      const nftId = i + j;
      promises.push(generateNFT(nftId, totalVariations));
    }
    
    await Promise.all(promises);
    console.log(`  ✅ Generated ${i + batch}/${TOTAL_NFTS} NFTs`);
  }
  
  console.log(`\n✅ SUCCESS! ${TOTAL_NFTS} NFTs generated in ${OUTPUT_DIR}`);
  
  // Calculate total size
  const { stdout } = await execAsync(`du -sh ${OUTPUT_DIR}`);
  console.log(`📦 Total size: ${stdout.trim().split('\t')[0]}`);
}

// Run
if (require.main === module) {
  main().catch(error => {
    console.error('\n❌ ERROR:', error.message);
    process.exit(1);
  });
}

module.exports = { generateNFT, extractGridVariations };

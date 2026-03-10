#!/usr/bin/env node

/**
 * 🦞 Extract individual variations from grid images
 * Automatically detects grid layout and extracts cells
 */

const { exec } = require('child_process');
const { promisify } = require('util');
const fs = require('fs').promises;
const path = require('path');

const execAsync = promisify(exec);

const GRIDS_DIR = path.join(__dirname, '../grids');
const OUTPUT_DIR = path.join(__dirname, '../variations');

// Grid configurations (manually specified based on observation)
const GRID_CONFIGS = {
  'grid_1.jpg': { rows: 1, cols: 1, cellW: 1024, cellH: 1024 }, // Single large image
  'grid_2.jpg': { rows: 2, cols: 2, cellW: 512, cellH: 512 },   // 2x2 grid
  'grid_3.jpg': { rows: 4, cols: 3, cellW: 284, cellH: 320 },   // 3x4 grid
  'grid_4.jpg': { rows: 4, cols: 3, cellW: 284, cellH: 320 },   // 3x4 grid
  'grid_5.jpg': { rows: 4, cols: 3, cellW: 284, cellH: 320 },   // 3x4 grid
  'grid_6.jpg': { rows: 4, cols: 3, cellW: 284, cellH: 320 },   // 3x4 grid
};

async function extractGrid(gridFile, config) {
  const gridPath = path.join(GRIDS_DIR, gridFile);
  const { rows, cols, cellW, cellH } = config;
  
  console.log(`\n📐 Processing: ${gridFile} (${cols}x${rows} = ${cols * rows} cells)`);
  
  const variations = [];
  let index = 0;
  
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const x = col * cellW;
      const y = row * cellH;
      const outputFile = path.join(OUTPUT_DIR, `var_${gridFile.replace('.jpg', '')}_${String(index).padStart(2, '0')}.png`);
      
      // Extract cell using ImageMagick
      const cmd = `convert "${gridPath}" -crop ${cellW}x${cellH}+${x}+${y} +repage "${outputFile}"`;
      
      try {
        await execAsync(cmd);
        variations.push(outputFile);
        index++;
      } catch (error) {
        console.error(`  ❌ Failed [${row},${col}]: ${error.message}`);
      }
    }
  }
  
  console.log(`  ✅ Extracted ${variations.length} variations`);
  return variations;
}

async function main() {
  console.log('🎨 CLAW CLUB - Variation Extractor\n');
  
  // Create output directory
  await fs.mkdir(OUTPUT_DIR, { recursive: true });
  
  let totalVariations = 0;
  
  // Extract each grid
  for (const [gridFile, config] of Object.entries(GRID_CONFIGS)) {
    const variations = await extractGrid(gridFile, config);
    totalVariations += variations.length;
  }
  
  console.log(`\n✅ EXTRACTION COMPLETE!`);
  console.log(`📦 Total variations: ${totalVariations}`);
  console.log(`📁 Output: ${OUTPUT_DIR}`);
  
  // List all variations
  const files = await fs.readdir(OUTPUT_DIR);
  console.log(`\nFiles created: ${files.length}`);
}

if (require.main === module) {
  main().catch(error => {
    console.error('\n❌ ERROR:', error.message);
    process.exit(1);
  });
}

module.exports = { extractGrid };

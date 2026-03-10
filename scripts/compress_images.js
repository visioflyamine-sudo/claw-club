#!/usr/bin/env node

/**
 * 🦞 CLAW CLUB - Image Compressor
 * 
 * Compresses NFT images to reduce storage size for Filebase upload.
 * Target: ~40% size reduction with minimal quality loss
 */

const { exec } = require('child_process');
const { promisify } = require('util');
const fs = require('fs').promises;
const path = require('path');

const execAsync = promisify(exec);

const INPUT_DIR = path.join(__dirname, '../output_nfts');
const OUTPUT_DIR = path.join(__dirname, '../compressed_nfts');
const QUALITY = 85; // 85% quality = good balance
const BATCH_SIZE = 50; // Process in batches

async function compressImage(inputPath, outputPath) {
  const cmd = `convert "${inputPath}" -quality ${QUALITY} "${outputPath}"`;
  await execAsync(cmd);
}

async function main() {
  console.log('🗜️  CLAW CLUB IMAGE COMPRESSOR\n');
  
  // Create output directory
  await fs.mkdir(OUTPUT_DIR, { recursive: true });
  
  // Get all PNG files
  const files = await fs.readdir(INPUT_DIR);
  const pngFiles = files.filter(f => f.endsWith('.png'));
  
  console.log(`Found ${pngFiles.length} images to compress`);
  console.log(`Quality: ${QUALITY}%`);
  console.log(`Output: ${OUTPUT_DIR}\n`);
  
  const startTime = Date.now();
  let processed = 0;
  
  // Process in batches
  for (let i = 0; i < pngFiles.length; i += BATCH_SIZE) {
    const batch = pngFiles.slice(i, i + BATCH_SIZE);
    const promises = batch.map(file => {
      const inputPath = path.join(INPUT_DIR, file);
      const outputPath = path.join(OUTPUT_DIR, file);
      return compressImage(inputPath, outputPath);
    });
    
    await Promise.all(promises);
    processed += batch.length;
    
    const percent = ((processed / pngFiles.length) * 100).toFixed(1);
    const elapsed = ((Date.now() - startTime) / 1000).toFixed(0);
    const eta = ((elapsed / processed) * (pngFiles.length - processed)).toFixed(0);
    
    console.log(`  ✅ ${processed}/${pngFiles.length} (${percent}%) - ${elapsed}s elapsed, ~${eta}s remaining`);
  }
  
  // Calculate size reduction
  const { stdout: inputSize } = await execAsync(`du -sh ${INPUT_DIR}`);
  const { stdout: outputSize } = await execAsync(`du -sh ${OUTPUT_DIR}`);
  
  console.log(`\n✅ COMPRESSION COMPLETE!`);
  console.log(`📦 Original size: ${inputSize.trim().split('\t')[0]}`);
  console.log(`📦 Compressed size: ${outputSize.trim().split('\t')[0]}`);
  
  const totalTime = ((Date.now() - startTime) / 1000).toFixed(1);
  console.log(`⏱️  Total time: ${totalTime}s`);
}

if (require.main === module) {
  main().catch(error => {
    console.error('❌ ERROR:', error.message);
    process.exit(1);
  });
}

module.exports = { compressImage };

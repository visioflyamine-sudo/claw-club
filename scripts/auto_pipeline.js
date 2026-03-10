#!/usr/bin/env node

/**
 * 🦞 CLAW CLUB - Auto Pipeline
 * 
 * Waits for compression to finish, then automatically uploads to Filebase
 */

const { exec } = require('child_process');
const { promisify } = require('util');
const fs = require('fs').promises;
const path = require('path');

const execAsync = promisify(exec);

const COMPRESSED_DIR = path.join(__dirname, '../compressed_nfts');
const EXPECTED_COUNT = 3000;

async function waitForCompression() {
  console.log('⏳ Waiting for compression to complete...\n');
  
  let lastCount = 0;
  
  while (true) {
    try {
      const files = await fs.readdir(COMPRESSED_DIR);
      const pngFiles = files.filter(f => f.endsWith('.png'));
      const count = pngFiles.length;
      
      if (count !== lastCount) {
        const progress = ((count / EXPECTED_COUNT) * 100).toFixed(1);
        console.log(`  📊 Progress: ${count}/${EXPECTED_COUNT} (${progress}%)`);
        lastCount = count;
      }
      
      if (count >= EXPECTED_COUNT) {
        console.log('\n✅ Compression complete!\n');
        return true;
      }
      
      // Wait 10 seconds before checking again
      await new Promise(resolve => setTimeout(resolve, 10000));
      
    } catch (error) {
      // Directory doesn't exist yet
      await new Promise(resolve => setTimeout(resolve, 5000));
    }
  }
}

async function uploadToFilebase() {
  console.log('☁️  Starting upload to Filebase...\n');
  
  const uploadScript = path.join(__dirname, 'upload_to_filebase.js');
  
  try {
    const { stdout, stderr } = await execAsync(`node ${uploadScript}`);
    console.log(stdout);
    if (stderr) console.error(stderr);
    return true;
  } catch (error) {
    console.error('❌ Upload failed:', error.message);
    return false;
  }
}

async function main() {
  console.log('🦞 CLAW CLUB AUTO PIPELINE\n');
  console.log('This script will:');
  console.log('1. Wait for compression to finish');
  console.log('2. Automatically upload to Filebase');
  console.log('3. Save all URLs\n');
  console.log('Starting...\n');
  
  // Step 1: Wait for compression
  await waitForCompression();
  
  // Check final size
  const { stdout: size } = await execAsync(`du -sh ${COMPRESSED_DIR}`);
  console.log(`📦 Compressed size: ${size.trim().split('\t')[0]}\n`);
  
  // Step 2: Upload to Filebase
  const uploadSuccess = await uploadToFilebase();
  
  if (uploadSuccess) {
    console.log('\n🎉 PIPELINE COMPLETE!');
    console.log('✅ 3000 NFTs compressed');
    console.log('✅ Uploaded to Filebase');
    console.log('✅ URLs saved to nft_urls.json');
    console.log('\n📍 Next: Generate metadata with image URLs');
  } else {
    console.log('\n⚠️  Upload failed. Check errors above.');
  }
}

if (require.main === module) {
  main().catch(error => {
    console.error('\n❌ ERROR:', error.message);
    process.exit(1);
  });
}

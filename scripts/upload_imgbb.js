#!/usr/bin/env node

/**
 * 🦞 Upload to ImgBB (free image hosting)
 * Uses public API - no account needed!
 */

const fs = require('fs');
const path = require('path');
const FormData = require('form-data');
const fetch = require('node-fetch');

const INPUT_DIR = path.join(__dirname, '../compressed_nfts');
const API_KEY = '8d32c3f5a47d306f8db53e1ff14e4722'; // Public demo key
const BATCH_SIZE = 1;
const DELAY_MS = 2000; // 2 seconds between uploads to avoid rate limit

async function uploadImage(filePath, filename) {
  const form = new FormData();
  form.append('image', fs.createReadStream(filePath));
  
  const response = await fetch(`https://api.imgbb.com/1/upload?key=${API_KEY}`, {
    method: 'POST',
    body: form
  });
  
  const data = await response.json();
  
  if (data.success) {
    return {
      filename,
      url: data.data.url,
      display_url: data.data.display_url,
      delete_url: data.data.delete_url
    };
  } else {
    throw new Error(data.error.message || 'Upload failed');
  }
}

function delay(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function main() {
  console.log('🦞 IMGBB UPLOADER\n');
  console.log('Uploading to free image hosting...\n');
  
  const files = (await fs.promises.readdir(INPUT_DIR))
    .filter(f => f.endsWith('.png'))
    .sort();
  
  console.log(`Found ${files.length} images\n`);
  console.log('⚠️  Note: ImgBB free has rate limits, this will be SLOW (~1-2 hours)\n');
  console.log('Starting uploads...\n');
  
  const results = [];
  const startTime = Date.now();
  
  for (let i = 0; i < files.length; i++) {
    const file = files[i];
    const filePath = path.join(INPUT_DIR, file);
    
    try {
      const result = await uploadImage(filePath, file);
      results.push(result);
      
      const progress = ((i + 1) / files.length * 100).toFixed(1);
      const elapsed = ((Date.now() - startTime) / 1000 / 60).toFixed(1);
      const eta = ((elapsed / (i + 1)) * (files.length - i - 1)).toFixed(0);
      
      console.log(`✅ ${i + 1}/${files.length} (${progress}%) - ${file} - ETA: ${eta}min`);
      
      // Save progress every 10 uploads
      if ((i + 1) % 10 === 0) {
        await fs.promises.writeFile(
          path.join(__dirname, '../imgbb_urls.json'),
          JSON.stringify(results, null, 2)
        );
      }
      
      // Delay to avoid rate limit
      if (i < files.length - 1) {
        await delay(DELAY_MS);
      }
      
    } catch (error) {
      console.error(`❌ ${file}: ${error.message}`);
      
      // If rate limited, wait longer
      if (error.message.includes('rate') || error.message.includes('limit')) {
        console.log('⏳ Rate limited, waiting 60 seconds...');
        await delay(60000);
      }
    }
  }
  
  // Final save
  await fs.promises.writeFile(
    path.join(__dirname, '../imgbb_urls.json'),
    JSON.stringify(results, null, 2)
  );
  
  console.log(`\n✅ COMPLETE!`);
  console.log(`Uploaded: ${results.length}/${files.length}`);
  console.log(`URLs saved to: imgbb_urls.json`);
  
  const totalTime = ((Date.now() - startTime) / 1000 / 60).toFixed(1);
  console.log(`Total time: ${totalTime} minutes`);
}

main().catch(console.error);

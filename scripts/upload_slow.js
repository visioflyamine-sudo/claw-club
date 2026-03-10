#!/usr/bin/env node

/**
 * 🦞 SLOW UPLOAD - Uploads with rate limiting to avoid quota issues
 */

require('dotenv').config();
const AWS = require('aws-sdk');
const fs = require('fs').promises;
const path = require('path');

const INPUT_DIR = path.join(__dirname, '../compressed_nfts');
const BATCH_SIZE = 5; // Upload only 5 at a time
const DELAY_MS = 2000; // Wait 2 seconds between batches

const s3 = new AWS.S3({
  endpoint: 'https://s3.filebase.com',
  accessKeyId: process.env.FILEBASE_KEY,
  secretAccessKey: process.env.FILEBASE_SECRET,
  s3ForcePathStyle: true,
  signatureVersion: 'v4'
});

async function uploadFile(filePath, fileName) {
  const fileContent = await fs.readFile(filePath);
  
  const params = {
    Bucket: process.env.FILEBASE_BUCKET,
    Key: `nfts/${fileName}`,
    Body: fileContent,
    ContentType: 'image/png'
  };
  
  const result = await s3.upload(params).promise();
  return result.Location;
}

function delay(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function main() {
  console.log('🐌 SLOW UPLOAD TO FILEBASE\n');
  console.log(`Batch size: ${BATCH_SIZE}`);
  console.log(`Delay: ${DELAY_MS}ms between batches\n`);
  
  // Get all PNG files
  const files = await fs.readdir(INPUT_DIR);
  const pngFiles = files.filter(f => f.endsWith('.png')).sort();
  
  // Check what's already uploaded
  let uploaded = [];
  try {
    const existing = await s3.listObjectsV2({
      Bucket: process.env.FILEBASE_BUCKET,
      Prefix: 'nfts/'
    }).promise();
    
    if (existing.Contents) {
      uploaded = existing.Contents.map(obj => obj.Key.replace('nfts/', ''));
      console.log(`✅ Already uploaded: ${uploaded.length} files\n`);
    }
  } catch (err) {
    console.log('No existing files\n');
  }
  
  // Filter out already uploaded
  const toUpload = pngFiles.filter(f => !uploaded.includes(f));
  console.log(`📤 Files to upload: ${toUpload.length}/${pngFiles.length}\n`);
  
  if (toUpload.length === 0) {
    console.log('✅ All files already uploaded!');
    return;
  }
  
  const startTime = Date.now();
  const urls = [];
  let successCount = 0;
  let errorCount = 0;
  
  // Upload in small batches with delays
  for (let i = 0; i < toUpload.length; i += BATCH_SIZE) {
    const batch = toUpload.slice(i, i + BATCH_SIZE);
    
    try {
      const promises = batch.map(file => {
        const filePath = path.join(INPUT_DIR, file);
        return uploadFile(filePath, file);
      });
      
      const batchUrls = await Promise.all(promises);
      urls.push(...batchUrls);
      successCount += batch.length;
      
      const progress = ((successCount + uploaded.length) / pngFiles.length * 100).toFixed(1);
      const elapsed = ((Date.now() - startTime) / 1000).toFixed(0);
      
      console.log(`  ✅ ${successCount + uploaded.length}/${pngFiles.length} (${progress}%) - ${elapsed}s elapsed`);
      
      // Wait before next batch (except last one)
      if (i + BATCH_SIZE < toUpload.length) {
        await delay(DELAY_MS);
      }
      
    } catch (error) {
      console.error(`  ❌ Batch failed: ${error.message}`);
      errorCount += batch.length;
      
      // If quota error, stop completely
      if (error.message.includes('quota') || error.message.includes('exceeded')) {
        console.log(`\n⚠️  Storage quota reached at ${successCount + uploaded.length} files`);
        console.log(`This appears to be a hard limit on the free tier.`);
        break;
      }
      
      // Wait longer after error
      await delay(DELAY_MS * 2);
    }
  }
  
  console.log(`\n📊 UPLOAD SUMMARY:`);
  console.log(`   Already had: ${uploaded.length}`);
  console.log(`   Uploaded now: ${successCount}`);
  console.log(`   Failed: ${errorCount}`);
  console.log(`   Total: ${successCount + uploaded.length}/${pngFiles.length}`);
  
  const totalTime = ((Date.now() - startTime) / 1000).toFixed(1);
  console.log(`⏱️  Time: ${totalTime}s`);
}

if (require.main === module) {
  main().catch(error => {
    console.error('\n❌ ERROR:', error.message);
    process.exit(1);
  });
}

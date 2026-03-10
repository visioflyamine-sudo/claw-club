#!/usr/bin/env node

/**
 * 🦞 CLAW CLUB - Filebase Uploader
 * 
 * Uploads compressed NFT images to Filebase (IPFS/Arweave gateway)
 */

require('dotenv').config();
const AWS = require('aws-sdk');
const fs = require('fs').promises;
const path = require('path');

const INPUT_DIR = path.join(__dirname, '../compressed_nfts');
const BATCH_SIZE = 10; // Upload 10 at a time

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
    ContentType: 'image/png',
    Metadata: {
      'project': 'claw-club',
      'type': 'nft-image'
    }
  };
  
  const result = await s3.upload(params).promise();
  return result.Location;
}

async function main() {
  console.log('☁️  CLAW CLUB FILEBASE UPLOADER\n');
  console.log(`Bucket: ${process.env.FILEBASE_BUCKET}`);
  console.log(`Source: ${INPUT_DIR}\n`);
  
  // Get all PNG files
  const files = await fs.readdir(INPUT_DIR);
  const pngFiles = files.filter(f => f.endsWith('.png'));
  
  console.log(`Found ${pngFiles.length} images to upload\n`);
  
  const startTime = Date.now();
  const urls = [];
  
  // Upload in batches
  for (let i = 0; i < pngFiles.length; i += BATCH_SIZE) {
    const batch = pngFiles.slice(i, i + BATCH_SIZE);
    const promises = batch.map(file => {
      const filePath = path.join(INPUT_DIR, file);
      return uploadFile(filePath, file);
    });
    
    const batchUrls = await Promise.all(promises);
    urls.push(...batchUrls);
    
    const percent = ((urls.length / pngFiles.length) * 100).toFixed(1);
    console.log(`  ✅ ${urls.length}/${pngFiles.length} (${percent}%)`);
  }
  
  // Save URLs to file
  const urlsFile = path.join(__dirname, '../nft_urls.json');
  await fs.writeFile(urlsFile, JSON.stringify(urls, null, 2));
  
  console.log(`\n✅ UPLOAD COMPLETE!`);
  console.log(`📝 URLs saved to: ${urlsFile}`);
  
  const totalTime = ((Date.now() - startTime) / 1000).toFixed(1);
  console.log(`⏱️  Total time: ${totalTime}s`);
}

if (require.main === module) {
  main().catch(error => {
    console.error('❌ ERROR:', error.message);
    process.exit(1);
  });
}

module.exports = { uploadFile };

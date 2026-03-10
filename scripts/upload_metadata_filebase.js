#!/usr/bin/env node

/**
 * Upload metadata JSON files to Filebase
 */

require('dotenv').config();
const AWS = require('aws-sdk');
const fs = require('fs').promises;
const path = require('path');

const METADATA_DIR = path.join(__dirname, '../metadata');
const BATCH_SIZE = 10;
const DELAY_MS = 1000;

const s3 = new AWS.S3({
  endpoint: 'https://s3.filebase.com',
  accessKeyId: process.env.FILEBASE_KEY,
  secretAccessKey: process.env.FILEBASE_SECRET,
  s3ForcePathStyle: true,
  signatureVersion: 'v4'
});

async function uploadFile(filePath, fileName) {
  const fileContent = await fs.readFile(filePath, 'utf8');
  
  const params = {
    Bucket: process.env.FILEBASE_BUCKET,
    Key: `metadata/${fileName}`,
    Body: fileContent,
    ContentType: 'application/json',
  };
  
  const result = await s3.upload(params).promise();
  return result.Location;
}

function delay(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function main() {
  console.log('☁️  UPLOADING METADATA TO FILEBASE\n');
  
  const files = await fs.readdir(METADATA_DIR);
  const jsonFiles = files.filter(f => f.endsWith('.json')).sort((a, b) => {
    const numA = parseInt(a.replace('.json', ''));
    const numB = parseInt(b.replace('.json', ''));
    return numA - numB;
  });
  
  console.log(`Found ${jsonFiles.length} metadata files\n`);
  
  const startTime = Date.now();
  const urls = [];
  let successCount = 0;
  
  for (let i = 0; i < jsonFiles.length; i += BATCH_SIZE) {
    const batch = jsonFiles.slice(i, i + BATCH_SIZE);
    
    try {
      const promises = batch.map(file => {
        const filePath = path.join(METADATA_DIR, file);
        return uploadFile(filePath, file);
      });
      
      const batchUrls = await Promise.all(promises);
      urls.push(...batchUrls);
      successCount += batch.length;
      
      const progress = ((successCount / jsonFiles.length) * 100).toFixed(1);
      console.log(`  ✅ ${successCount}/${jsonFiles.length} (${progress}%)`);
      
      if (i + BATCH_SIZE < jsonFiles.length) {
        await delay(DELAY_MS);
      }
      
    } catch (error) {
      console.error(`  ❌ Batch failed: ${error.message}`);
      
      if (error.message.includes('quota') || error.message.includes('exceeded')) {
        console.log(`\n⚠️  Quota reached at ${successCount} files`);
        break;
      }
    }
  }
  
  // Save URLs
  const urlsFile = path.join(__dirname, '../metadata_urls.json');
  await fs.writeFile(urlsFile, JSON.stringify(urls, null, 2));
  
  console.log(`\n✅ UPLOAD COMPLETE!`);
  console.log(`   Uploaded: ${successCount}/${jsonFiles.length}`);
  console.log(`   URLs saved to: metadata_urls.json`);
  
  const totalTime = ((Date.now() - startTime) / 1000).toFixed(1);
  console.log(`⏱️  Total time: ${totalTime}s`);
}

main().catch(console.error);

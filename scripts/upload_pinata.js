#!/usr/bin/env node

/**
 * 🦞 CLAW CLUB - Pinata IPFS Uploader
 * 
 * Uploads all 3000 NFTs to Pinata IPFS
 */

require('dotenv').config();
const { PinataSDK } = require("pinata-web3");
const fs = require('fs').promises;
const path = require('path');

const INPUT_DIR = path.join(__dirname, '../compressed_nfts');

async function uploadToPinata(jwt) {
  console.log('🦞 CLAW CLUB PINATA UPLOADER\n');
  console.log('Initializing Pinata SDK...\n');
  
  const pinata = new PinataSDK({
    pinataJwt: jwt,
  });
  
  // Test connection
  try {
    await pinata.testAuthentication();
    console.log('✅ Pinata authentication successful!\n');
  } catch (error) {
    console.error('❌ Authentication failed:', error.message);
    process.exit(1);
  }
  
  // Get all PNG files
  const files = await fs.readdir(INPUT_DIR);
  const pngFiles = files.filter(f => f.endsWith('.png')).sort();
  
  console.log(`📦 Found ${pngFiles.length} images to upload\n`);
  console.log('⏳ Uploading directory to IPFS (this may take 10-20 minutes)...\n');
  
  const startTime = Date.now();
  
  try {
    // Upload entire directory at once
    const upload = await pinata.upload.folder(INPUT_DIR);
    
    const ipfsHash = upload.IpfsHash;
    const ipfsUrl = `https://gateway.pinata.cloud/ipfs/${ipfsHash}`;
    
    console.log('\n✅ UPLOAD COMPLETE!\n');
    console.log(`📍 IPFS Hash: ${ipfsHash}`);
    console.log(`🌐 Gateway URL: ${ipfsUrl}`);
    console.log(`\nIndividual NFT access pattern:`);
    console.log(`https://gateway.pinata.cloud/ipfs/${ipfsHash}/nft_0000.png`);
    console.log(`https://gateway.pinata.cloud/ipfs/${ipfsHash}/nft_0001.png`);
    console.log(`...etc`);
    
    // Save info
    const info = {
      ipfsHash,
      gatewayUrl: ipfsUrl,
      totalFiles: pngFiles.length,
      uploadedAt: new Date().toISOString(),
      accessPattern: `https://gateway.pinata.cloud/ipfs/${ipfsHash}/nft_XXXX.png`
    };
    
    await fs.writeFile(
      path.join(__dirname, '../pinata_upload_info.json'),
      JSON.stringify(info, null, 2)
    );
    
    console.log(`\n💾 Upload info saved to pinata_upload_info.json`);
    
    const totalTime = ((Date.now() - startTime) / 1000 / 60).toFixed(1);
    console.log(`⏱️  Total time: ${totalTime} minutes`);
    
    return info;
    
  } catch (error) {
    console.error('\n❌ Upload failed:', error.message);
    throw error;
  }
}

async function main() {
  const jwt = process.env.PINATA_JWT;
  
  if (!jwt) {
    console.error('❌ ERROR: PINATA_JWT not found in .env file!');
    console.log('\nAdd this to your .env file:');
    console.log('PINATA_JWT=your_jwt_token_here');
    process.exit(1);
  }
  
  await uploadToPinata(jwt);
}

if (require.main === module) {
  main().catch(error => {
    console.error('\n❌ ERROR:', error.message);
    process.exit(1);
  });
}

module.exports = { uploadToPinata };

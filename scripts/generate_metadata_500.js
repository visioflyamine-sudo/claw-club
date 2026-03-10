#!/usr/bin/env node

/**
 * Generate metadata for 500 NFTs with Filebase URLs
 */

require('dotenv').config();
const AWS = require('aws-sdk');
const fs = require('fs').promises;
const path = require('path');

const s3 = new AWS.S3({
  endpoint: 'https://s3.filebase.com',
  accessKeyId: process.env.FILEBASE_KEY,
  secretAccessKey: process.env.FILEBASE_SECRET,
  s3ForcePathStyle: true,
  signatureVersion: 'v4'
});

const METADATA_DIR = path.join(__dirname, '../metadata');

async function generateMetadata() {
  console.log('🦞 GENERATING METADATA FOR 500 NFTs\n');
  
  // Get all uploaded files
  const response = await s3.listObjectsV2({
    Bucket: 'clawclub',
    Prefix: 'nfts/',
    MaxKeys: 510
  }).promise();
  
  console.log(`Found ${response.Contents.length} images on Filebase\n`);
  
  // Create metadata directory
  await fs.mkdir(METADATA_DIR, { recursive: true });
  
  const rarityTiers = {
    legendary: { name: 'Rainbow Lobster Legendary', percent: 5, count: 25 },
    luxury: { name: 'Purple Lobster Luxury', percent: 25, count: 125 },
    gangster: { name: 'Blue Crab Gangster', percent: 30, count: 150 },
    classic: { name: 'Classic Red Lobster', percent: 40, count: 200 }
  };
  
  let metadataFiles = [];
  
  for (let i = 0; i < response.Contents.length; i++) {
    const obj = response.Contents[i];
    const nftNumber = parseInt(obj.Key.match(/nft_(\d+)/)[1]);
    
    // Determine rarity
    let rarity, tier;
    if (i < 25) {
      tier = rarityTiers.legendary;
      rarity = 'Legendary';
    } else if (i < 150) {
      tier = rarityTiers.luxury;
      rarity = 'Luxury';
    } else if (i < 300) {
      tier = rarityTiers.gangster;
      rarity = 'Gangster';
    } else {
      tier = rarityTiers.classic;
      rarity = 'Classic';
    }
    
    // Generate image URL (Filebase IPFS gateway)
    const etag = obj.ETag.replace(/"/g, '');
    const imageUrl = `https://ipfs.filebase.io/ipfs/${etag}`;
    
    const metadata = {
      name: `Claw Club #${nftNumber}`,
      symbol: 'CLAW',
      description: `${tier.name} - A unique member of the Claw Club, living in the depths of the Solana ocean.`,
      image: imageUrl,
      attributes: [
        {
          trait_type: 'Rarity',
          value: rarity
        },
        {
          trait_type: 'Tier',
          value: tier.name
        },
        {
          trait_type: 'Collection',
          value: 'Genesis'
        },
        {
          trait_type: 'Number',
          value: nftNumber
        }
      ],
      properties: {
        files: [
          {
            uri: imageUrl,
            type: 'image/png'
          }
        ],
        category: 'image',
        creators: [
          {
            address: 'CREATOR_WALLET_ADDRESS',
            share: 100
          }
        ]
      }
    };
    
    const filename = `${nftNumber}.json`;
    const filepath = path.join(METADATA_DIR, filename);
    
    await fs.writeFile(filepath, JSON.stringify(metadata, null, 2));
    metadataFiles.push({ number: nftNumber, file: filename, imageUrl });
    
    if ((i + 1) % 50 === 0) {
      console.log(`  ✅ Generated ${i + 1}/${response.Contents.length} metadata files`);
    }
  }
  
  console.log(`\n✅ ALL METADATA GENERATED!`);
  console.log(`📁 Location: ${METADATA_DIR}`);
  console.log(`📊 Total: ${metadataFiles.length} JSON files`);
  
  // Save mapping
  await fs.writeFile(
    path.join(__dirname, '../metadata_mapping.json'),
    JSON.stringify(metadataFiles, null, 2)
  );
  
  console.log(`\n📝 Mapping saved to metadata_mapping.json`);
  
  return metadataFiles;
}

generateMetadata().catch(console.error);

#!/usr/bin/env node

const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = 8080;
const NFTS_DIR = path.join(__dirname, 'compressed_nfts');

const server = http.createServer((req, res) => {
  // CORS headers
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET');
  
  // Parse URL
  const url = req.url;
  
  if (url === '/' || url === '/index.html') {
    // Serve index
    res.writeHead(200, { 'Content-Type': 'text/html' });
    res.end(`
<!DOCTYPE html>
<html>
<head>
  <title>Claw Club NFT Assets</title>
  <style>
    body { font-family: Arial; max-width: 1200px; margin: 20px auto; padding: 20px; }
    h1 { color: #e74c3c; }
    .gallery { display: grid; grid-template-columns: repeat(auto-fill, minmax(150px, 1fr)); gap: 10px; }
    .nft { text-align: center; border: 2px solid #333; padding: 5px; }
    .nft img { width: 100%; height: auto; }
  </style>
</head>
<body>
  <h1>🦞 Claw Club NFT Assets</h1>
  <p>3,000 unique NFTs - Access via: <code>/nfts/nft_XXXX.png</code></p>
  <div class="gallery" id="gallery"></div>
  <script>
    for (let i = 0; i < 30; i++) {
      const num = String(i).padStart(4, '0');
      const div = document.createElement('div');
      div.className = 'nft';
      div.innerHTML = \`<img src="/nfts/nft_\${num}.png"><br>#\${num}\`;
      gallery.appendChild(div);
    }
  </script>
</body>
</html>
    `);
  } else if (url.startsWith('/nfts/')) {
    // Serve NFT image
    const filename = path.basename(url);
    const filePath = path.join(NFTS_DIR, filename);
    
    fs.readFile(filePath, (err, data) => {
      if (err) {
        res.writeHead(404);
        res.end('Not found');
      } else {
        res.writeHead(200, { 'Content-Type': 'image/png' });
        res.end(data);
      }
    });
  } else {
    res.writeHead(404);
    res.end('Not found');
  }
});

server.listen(PORT, () => {
  console.log(`🦞 Claw Club NFT Server running!`);
  console.log(`📍 http://localhost:${PORT}`);
  console.log(`\nAccess NFTs at:`);
  console.log(`  http://localhost:${PORT}/nfts/nft_0000.png`);
  console.log(`  http://localhost:${PORT}/nfts/nft_0001.png`);
  console.log(`  ... etc`);
});

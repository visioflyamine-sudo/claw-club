#!/bin/bash

# Instructions pour push sur GitHub
# Run this script after logging into GitHub

echo "🦞 CLAW CLUB - Push to GitHub"
echo ""
echo "Make sure you're logged in to GitHub CLI or have credentials set up!"
echo ""

# Set remote
git remote remove origin 2>/dev/null
git remote add origin https://github.com/visioflyamine-sudo/-claw-club.git

# Rename branch
git branch -M main

# Push
echo "Pushing to GitHub..."
git push -u origin main

echo ""
echo "✅ Done! Check your repo:"
echo "https://github.com/visioflyamine-sudo/-claw-club"
echo ""
echo "Metadata will be accessible at:"
echo "https://raw.githubusercontent.com/visioflyamine-sudo/-claw-club/main/metadata/0.json"

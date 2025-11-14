#!/bin/bash

# GitHub Setup Script for AETHERFLUX (Linux/Mac)

echo "🚀 AETHERFLUX - GitHub Repository Setup"
echo "========================================"
echo ""

# Check if git is installed
if ! command -v git &> /dev/null; then
    echo "❌ Git is not installed. Please install Git first."
    exit 1
fi

echo "✅ Git is installed"
echo ""

# Get GitHub username
read -p "Enter your GitHub username: " username

if [ -z "$username" ]; then
    echo "❌ Username cannot be empty"
    exit 1
fi

# Get repository name
read -p "Enter repository name (default: aetherflux): " repoName
repoName=${repoName:-aetherflux}

# Confirm repository creation
echo ""
echo "⚠️  IMPORTANT: Your repository MUST be PRIVATE"
echo "This protects your proprietary code."
echo ""

read -p "Have you created a PRIVATE repository named '$repoName' on GitHub? (yes/no): " confirm

if [ "$confirm" != "yes" ]; then
    echo ""
    echo "📝 Please follow these steps:"
    echo "1. Go to https://github.com/new"
    echo "2. Repository name: $repoName"
    echo "3. Description: A living media organism - adaptive, private, eternal"
    echo "4. ✅ Make it PRIVATE"
    echo "5. Do NOT initialize with README (we have one)"
    echo "6. Click 'Create repository'"
    echo ""
    echo "Run this script again when done."
    exit 0
fi

# Set up remote
remoteUrl="https://github.com/$username/$repoName.git"

echo ""
echo "🔗 Setting up remote..."
git remote remove origin 2>/dev/null
git remote add origin "$remoteUrl"

# Check if remote was added
if git remote -v | grep -q "origin"; then
    echo "✅ Remote added successfully"
else
    echo "❌ Failed to add remote"
    exit 1
fi

# Push to GitHub
echo ""
echo "📤 Pushing code to GitHub..."
echo "You may be prompted to authenticate."
echo ""

git branch -M main
if git push -u origin main; then
    echo ""
    echo "✅ Code pushed successfully!"
    echo ""
    echo "🎉 Your repository is live at:"
    echo "https://github.com/$username/$repoName"
    echo ""
    
    echo "📋 Next Steps:"
    echo "1. Configure branch protection (see SECURITY.md)"
    echo "2. Enable Dependabot alerts"
    echo "3. Enable CodeQL scanning"
    echo "4. Set up 2FA on your GitHub account"
    echo "5. Review repository security settings"
    echo ""
    
    echo "📖 See SECURITY.md for detailed instructions"
    echo ""
else
    echo ""
    echo "❌ Push failed."
    echo ""
    echo "Common issues:"
    echo "1. Authentication failed - Set up GitHub CLI or personal access token"
    echo "2. Repository doesn't exist - Create it on GitHub first"
    echo "3. Permission denied - Check repository access"
    echo ""
fi

echo "Done! 🚀"
echo ""

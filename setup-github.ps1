# GitHub Setup Script for AETHERFLUX

Write-Host "🚀 AETHERFLUX - GitHub Repository Setup" -ForegroundColor Cyan
Write-Host "========================================`n" -ForegroundColor Cyan

# Check if git is installed
if (-not (Get-Command git -ErrorAction SilentlyContinue)) {
    Write-Host "❌ Git is not installed. Please install Git first." -ForegroundColor Red
    exit 1
}

Write-Host "✅ Git is installed`n" -ForegroundColor Green

# Get GitHub username
$username = Read-Host "Enter your GitHub username"

if ([string]::IsNullOrWhiteSpace($username)) {
    Write-Host "❌ Username cannot be empty" -ForegroundColor Red
    exit 1
}

# Get repository name (default: aetherflux)
$repoName = Read-Host "Enter repository name (default: aetherflux)"
if ([string]::IsNullOrWhiteSpace($repoName)) {
    $repoName = "aetherflux"
}

# Confirm repository will be private
Write-Host "`n⚠️  IMPORTANT: Your repository MUST be PRIVATE" -ForegroundColor Yellow
Write-Host "This protects your proprietary code.`n" -ForegroundColor Yellow

$confirm = Read-Host "Have you created a PRIVATE repository named '$repoName' on GitHub? (yes/no)"

if ($confirm -ne "yes") {
    Write-Host "`n📝 Please follow these steps:" -ForegroundColor Yellow
    Write-Host "1. Go to https://github.com/new" -ForegroundColor White
    Write-Host "2. Repository name: $repoName" -ForegroundColor White
    Write-Host "3. Description: A living media organism - adaptive, private, eternal" -ForegroundColor White
    Write-Host "4. ✅ Make it PRIVATE" -ForegroundColor White
    Write-Host "5. Do NOT initialize with README (we have one)" -ForegroundColor White
    Write-Host "6. Click 'Create repository'`n" -ForegroundColor White
    
    Write-Host "Run this script again when done." -ForegroundColor Cyan
    exit 0
}

# Set up remote
$remoteUrl = "https://github.com/$username/$repoName.git"

Write-Host "`n🔗 Setting up remote..." -ForegroundColor Cyan
git remote remove origin 2>$null
git remote add origin $remoteUrl

# Check if remote was added
$remote = git remote -v
if ($remote -match "origin") {
    Write-Host "✅ Remote added successfully" -ForegroundColor Green
} else {
    Write-Host "❌ Failed to add remote" -ForegroundColor Red
    exit 1
}

# Push to GitHub
Write-Host "`n📤 Pushing code to GitHub..." -ForegroundColor Cyan
Write-Host "You may be prompted to authenticate.`n" -ForegroundColor Yellow

git branch -M main
$pushResult = git push -u origin main 2>&1

if ($LASTEXITCODE -eq 0) {
    Write-Host "`n✅ Code pushed successfully!" -ForegroundColor Green
    Write-Host "`n🎉 Your repository is live at:" -ForegroundColor Cyan
    Write-Host "https://github.com/$username/$repoName`n" -ForegroundColor White
    
    # Next steps
    Write-Host "📋 Next Steps:" -ForegroundColor Cyan
    Write-Host "1. Configure branch protection (see SECURITY.md)" -ForegroundColor White
    Write-Host "2. Enable Dependabot alerts" -ForegroundColor White
    Write-Host "3. Enable CodeQL scanning" -ForegroundColor White
    Write-Host "4. Set up 2FA on your GitHub account" -ForegroundColor White
    Write-Host "5. Review repository security settings`n" -ForegroundColor White
    
    Write-Host "📖 See SECURITY.md for detailed instructions`n" -ForegroundColor Yellow
    
} else {
    Write-Host "`n❌ Push failed. Error:" -ForegroundColor Red
    Write-Host $pushResult -ForegroundColor Red
    Write-Host "`nCommon issues:" -ForegroundColor Yellow
    Write-Host "1. Authentication failed - Set up GitHub CLI or personal access token" -ForegroundColor White
    Write-Host "2. Repository doesn't exist - Create it on GitHub first" -ForegroundColor White
    Write-Host "3. Permission denied - Check repository access`n" -ForegroundColor White
}

Write-Host "Done! 🚀`n" -ForegroundColor Cyan

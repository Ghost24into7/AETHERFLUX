# GitHub Repository Protection Guide

## 🔒 Repository Security Settings

### 1. Make Repository Private

```bash
# Via GitHub UI:
Settings → General → Danger Zone → Change repository visibility → Make private
```

### 2. Enable Branch Protection Rules

Go to: `Settings → Branches → Add rule`

**For `main` branch:**
- ✅ Require pull request reviews before merging
- ✅ Require status checks to pass before merging
- ✅ Require branches to be up to date before merging
- ✅ Require conversation resolution before merging
- ✅ Require signed commits
- ✅ Include administrators
- ✅ Restrict who can push to matching branches
- ✅ Allow force pushes: No
- ✅ Allow deletions: No

### 3. Enable Security Features

Go to: `Settings → Code security and analysis`

Enable:
- ✅ Dependency graph
- ✅ Dependabot alerts
- ✅ Dependabot security updates
- ✅ Grouped security updates
- ✅ Dependabot version updates
- ✅ Code scanning (CodeQL)
- ✅ Secret scanning
- ✅ Push protection

### 4. Restrict Access

Go to: `Settings → Collaborators and teams`

- **Owner**: Full access (you)
- **No collaborators** (solo project)
- **Public access**: Disabled (private repo)

### 5. Enable Two-Factor Authentication

Account Settings → Security → Two-factor authentication
- Use authenticator app (Authy, Google Authenticator)
- Save recovery codes securely

### 6. Use SSH Keys for Git Operations

```bash
# Generate SSH key
ssh-keygen -t ed25519 -C "your_email@example.com"

# Add to ssh-agent
eval "$(ssh-agent -s)"
ssh-add ~/.ssh/id_ed25519

# Add public key to GitHub
# Copy key: cat ~/.ssh/id_ed25519.pub
# Add at: Settings → SSH and GPG keys → New SSH key
```

### 7. Sign Commits with GPG

```bash
# Generate GPG key
gpg --full-generate-key

# List keys
gpg --list-secret-keys --keyid-format=long

# Export public key
gpg --armor --export YOUR_KEY_ID

# Add to GitHub: Settings → SSH and GPG keys → New GPG key

# Configure Git
git config --global user.signingkey YOUR_KEY_ID
git config --global commit.gpgsign true
```

### 8. Configure .gitignore

Ensure sensitive files are ignored:
```gitignore
# Secrets
.env
.env.local
.env.production
*.key
*.pem

# User Data (NEVER commit)
*.aether
user_data/
vault/
soul_fragments/

# Build artifacts
node_modules/
dist/
build/
.next/

# IDE
.vscode/
.idea/

# ML Models
models/*.bin
models/*.pth
models/*.onnx
```

### 9. Add License Protection

Already added: `LICENSE` file with proprietary license.

### 10. Enable GitHub Actions Security

Create `.github/workflows/security.yml`:

```yaml
name: Security Checks

on:
  push:
    branches: [ main ]
  pull_request:
    branches: [ main ]

jobs:
  security:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      
      - name: Run Snyk Security Scan
        uses: snyk/actions/node@master
        env:
          SNYK_TOKEN: ${{ secrets.SNYK_TOKEN }}
      
      - name: Run npm audit
        run: npm audit --audit-level=high
      
      - name: Run CodeQL Analysis
        uses: github/codeql-action/analyze@v2
```

### 11. Prevent Accidental Exposure

Add to `.git/hooks/pre-commit`:

```bash
#!/bin/bash

# Check for secrets
if grep -r "PRIVATE_KEY\|API_KEY\|SECRET" --exclude-dir=node_modules .; then
    echo "❌ Potential secret detected! Commit blocked."
    exit 1
fi

# Check for .env files
if git diff --cached --name-only | grep -q "^\.env"; then
    echo "❌ .env file detected! Commit blocked."
    exit 1
fi

echo "✅ Pre-commit checks passed"
exit 0
```

Make executable:
```bash
chmod +x .git/hooks/pre-commit
```

### 12. Monitor Repository Activity

Enable notifications:
- `Settings → Notifications → Watching`
- Email alerts for:
  - Security alerts
  - Pull requests
  - Issues
  - Releases

### 13. Regular Security Audits

```bash
# Run monthly
npm audit fix
npm run security:check
git log --show-signature  # Verify signed commits
```

### 14. Backup Strategy

```bash
# Weekly backup
git bundle create aetherflux-backup-$(date +%Y%m%d).bundle --all

# Store encrypted backups offline
gpg --encrypt aetherflux-backup-*.bundle
```

## 🚨 Emergency Response

### If Repository Is Compromised:

1. **Immediately revoke all access tokens**
2. **Rotate all API keys and secrets**
3. **Change GitHub password**
4. **Review commit history for unauthorized changes**
5. **Check Dependabot alerts**
6. **Review Access logs: Settings → Security log**

### If Code Is Leaked:

1. **DMCA Takedown Notice** to hosting platform
2. **Legal action** if necessary (consult lawyer)
3. **Change all authentication mechanisms**
4. **Issue new license with updated copyright**

## 📋 Security Checklist

- [ ] Repository is private
- [ ] Branch protection enabled
- [ ] Code scanning enabled
- [ ] Secret scanning enabled
- [ ] Dependabot enabled
- [ ] 2FA enabled on GitHub account
- [ ] SSH keys configured
- [ ] GPG signing enabled
- [ ] .gitignore configured
- [ ] Pre-commit hooks active
- [ ] Security workflow running
- [ ] No secrets in commit history
- [ ] License file present
- [ ] README states proprietary
- [ ] Access restricted (solo project)

## 🔐 Additional Protection

### Copyright Registration
Consider registering with:
- **US Copyright Office** (if in US)
- **WIPO** (international)

### Code Obfuscation (Optional)
For production builds:
```bash
npm install --save-dev javascript-obfuscator
```

### Watermarking
Add watermark to code:
```javascript
/**
 * Copyright (c) 2025 AETHERFLUX
 * All Rights Reserved
 * Build: ${BUILD_ID}
 * WARNING: Unauthorized use prohibited
 */
```

---

**🛡️ Security is not a feature. It's the foundation.**

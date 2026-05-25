#!/bin/bash

# Stable Release Verification Script for CFML Syntax Highlighting v1.6.0
# Run this script to verify the stable release is properly configured

echo "=== CFML Syntax Highlighting Extension - Stable Release v1.6.0 Verification ==="
echo "Date: $(date)"
echo ""

RELEASE_DOC=".copirate/working/archive/analysis-2025-07/STABLE-RELEASE-v1.6.0.md"
FIXTURE_DIR="fixtures/markdown-preview"

# Check extension package
echo "📦 Extension Package:"
if [ -f "markdown-cfml-syntax-1.6.0.vsix" ]; then
    echo "✅ markdown-cfml-syntax-1.6.0.vsix exists ($(du -h markdown-cfml-syntax-1.6.0.vsix | cut -f1))"
else
    echo "❌ Extension package not found!"
fi

# Check stable snapshot
echo ""
echo "📸 Stable Snapshot:"
SNAPSHOT="snapshots/markdown-cfml-syntax-v1.6.0-stable-20250706-190156.tar.gz"
if [ -f "$SNAPSHOT" ]; then
    echo "✅ Stable snapshot exists ($(du -h "$SNAPSHOT" | cut -f1))"
else
    echo "❌ Stable snapshot not found!"
fi

# Check core files
echo ""
echo "🔧 Core Implementation Files:"
FILES=(
    "src/cfml-highlightjs.ts"
    "src/extension.ts"
    "media/cfml-preview.css"
    "package.json"
    "$RELEASE_DOC"
)

for file in "${FILES[@]}"; do
    if [ -f "$file" ]; then
        echo "✅ $file exists"
    else
        echo "❌ $file missing!"
    fi
done

# Check test files
echo ""
echo "🧪 Test Files:"
TEST_FILES=(
    "$FIXTURE_DIR/test-comprehensive-v1.6.0.md"
    "$FIXTURE_DIR/test-enhanced-highlighting-v1.5.1.md"
)

for file in "${TEST_FILES[@]}"; do
    if [ -f "$file" ]; then
        echo "✅ $file exists"
    else
        echo "❌ $file missing!"
    fi
done

# Check package.json version
echo ""
echo "📋 Version Information:"
if [ -f "package.json" ]; then
    VERSION=$(grep '"version"' package.json | cut -d'"' -f4)
    echo "📝 Package version: $VERSION"
    if [ "$VERSION" = "1.6.0" ]; then
        echo "✅ Version is correct"
    else
        echo "❌ Version mismatch! Expected 1.6.0, found $VERSION"
    fi
fi

# Extension installation check
echo ""
echo "🔌 Extension Installation:"
if code --list-extensions | grep -q "local.markdown-cfml-syntax"; then
    echo "✅ Extension is installed in VS Code"
else
    echo "⚠️  Extension not currently installed in VS Code"
    echo "   Run: code --install-extension markdown-cfml-syntax-1.6.0.vsix --force"
fi

echo ""
echo "=== Verification Complete ==="
echo ""
echo "📁 To restore from snapshot:"
echo "   tar -xzf snapshots/markdown-cfml-syntax-v1.6.0-stable-20250706-190156.tar.gz"
echo ""
echo "🔄 To reinstall extension:"
echo "   code --install-extension markdown-cfml-syntax-1.6.0.vsix --force"
echo ""
echo "🧪 To test highlighting:"
echo "   Open $FIXTURE_DIR/test-comprehensive-v1.6.0.md in VS Code and view markdown preview"

# Changelog

## [1.7.2] - 2026-05-25

### Changed
- Refreshed the repository and Marketplace preview image.
- Simplified the README to keep the published page focused on Marketplace-facing usage.
- Updated the package script to route through `package:vsix` while preserving the bundled build required for preview highlighting.

## [1.7.1] - 2026-05-25

### Added
- Added Marketplace-ready publisher metadata, GitHub links, gallery banner metadata, and a dedicated icon path.

### Changed
- Added `cfscript` as a supported Markdown preview alias to match the grammar injection rules.
- Bundled the extension at build time so `highlight.js` no longer ships as a full runtime dependency tree.
- Removed verbose debug logging from extension activation and preview rendering.
- Updated packaging scripts and development dependency baselines to match the sibling EdgeInformation extensions.
- Refreshed the README for Marketplace publication and local install guidance.
- Tightened `.vscodeignore` so docs, tests, and Copirate workspace artifacts are not shipped in the VSIX.

## [1.7.0] - 2025-07-06 - **STABLE RELEASE**

### ✨ Major Improvements
- **Perfect CFML Function Highlighting**: Achieved professional VS Code-style syntax highlighting for CFML functions
- **Built-in vs User-defined Function Differentiation**: Built-in functions (len, trim, ucase, etc.) now appear in teal, user-defined functions in yellow
- **Dark/Light Theme Support**: Consistent, professional colors across all VS Code themes

### 🔧 Technical Fixes
- Fixed missing function highlighting rules in compiled JavaScript
- Added missing dark theme CSS rules for `.hljs-method` class
- Removed duplicate and conflicting CSS rules
- Corrected rule precedence order in highlight.js language definition
- Enhanced CSS with professional VS Code-style colors

### 🎨 Color Scheme (VS Code Professional)
- **Built-in Functions**: Teal (#4ec9b0) - `len`, `trim`, `ucase`, `find`, etc.
- **User-defined Functions**: Yellow (#dcdcaa) - `getName`, `test`, `processData`, etc.
- **Keywords**: Blue (#569cd6) - `cffunction`, `var`, `if`, `return`, etc.
- **Strings**: Orange-brown (#ce9178)
- **Comments**: Green (#6a9955)

### 📋 Verified Features
- ✅ Perfect function name highlighting in markdown preview
- ✅ Correct color differentiation between built-in and user functions
- ✅ Professional VS Code-style syntax colors
- ✅ Dark and light theme support
- ✅ No CSS conflicts or rule precedence issues

This version represents a major milestone with production-ready CFML syntax highlighting that matches professional development environment standards.

## Previous Versions
- [1.6.x] - Development iterations for function highlighting
- [1.5.x] - Basic CFML syntax support
- [1.0.0] - Initial release

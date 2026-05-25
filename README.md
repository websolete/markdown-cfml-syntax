# Markdown CFML Syntax

Markdown CFML Syntax adds CFML and ColdFusion highlighting to fenced Markdown code blocks in both the editor and Markdown preview.

## Features

- Highlights CFML fences in the Markdown editor through TextMate grammar injection
- Highlights CFML fences in Markdown preview through a bundled `markdown-it` and `highlight.js` integration
- Supports CFScript, tag-based CFML, and mixed CFML content
- Recognizes `cfml`, `coldfusion`, `cfscript`, `cfc`, and `cfm` fence identifiers
- Applies theme-aware preview styles for light and dark VS Code themes

## Usage

````markdown
```cfml
component {
    public string function greet(required string name) {
        return "Hello, #arguments.name#!";
    }
}
```

```cfscript
variables.message = "Preview highlighting works here too.";
```

```coldfusion
<cfset result = len("CFML")>
```
````

## Requirements

For editor-side grammar injection, install the CFML extension by kamasamak:

- [CFML Extension](https://marketplace.visualstudio.com/items?itemName=kamasamak.vscode-cfml)

Preview highlighting is bundled with this extension and does not require additional setup.

## Installation

Install from the Marketplace:

```bash
code --install-extension EdgeInformation.markdown-cfml-syntax
```

Or build and install locally:

```bash
npm install
npm run package
code --install-extension markdown-cfml-syntax-<version>.vsix
```

## Demo File

For a quick repo-level sample similar to the sibling dump extensions, open [demo-preview.sample.md](demo-preview.sample.md) and preview it in VS Code.

More exhaustive manual validation fixtures live under [fixtures/markdown-preview/README.md](fixtures/markdown-preview/README.md).

## Development

```bash
npm install
npm run compile
npm run package
```

## License

MIT. See [LICENSE](LICENSE).

## Changelog

Release notes are tracked in [CHANGELOG.md](CHANGELOG.md).

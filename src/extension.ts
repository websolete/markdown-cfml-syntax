import * as vscode from 'vscode';
import hljs from 'highlight.js/lib/core';
import { cfmlLanguage } from './cfml-highlightjs';

function isCfmlLanguage(lang: string): boolean {
    const cfmlAliases = ['cfml', 'coldfusion', 'cfscript', 'cfc', 'cfm'];
    return cfmlAliases.includes(lang.toLowerCase());
}

export function activate(_context: vscode.ExtensionContext) {
    return {
        extendMarkdownIt(md: any) {
            // Create a local instance of highlight.js for markdown preview only
            const localHljs = hljs.newInstance();
            localHljs.registerLanguage('cfml', cfmlLanguage);

            // Store the original fence renderer
            const originalFence = md.renderer.rules.fence;

            md.renderer.rules.fence = (tokens: any[], idx: number, options: any, env: any, self: any) => {
                const token = tokens[idx];
                const info = token.info ? token.info.trim() : '';
                const langName = info.split(/\s+/g)[0];

                // Check if this is a CFML code block
                if (langName && isCfmlLanguage(langName)) {
                    try {
                        // Use the local highlight.js instance to highlight CFML code
                        const highlightedResult = localHljs.highlight(token.content, { language: 'cfml' });
                        const highlightedContent = highlightedResult.value;

                        return `<pre><code class="hljs language-${md.utils.escapeHtml(langName)}">${highlightedContent}</code></pre>`;
                    } catch (error) {
                        console.error('Error highlighting CFML code with highlight.js:', error);

                        // Fallback to escaped content without highlighting
                        const escapedContent = md.utils.escapeHtml(token.content);
                        return `<pre><code class="hljs language-${md.utils.escapeHtml(langName)}">${escapedContent}</code></pre>`;
                    }
                }

                // Fall back to the original renderer for other languages
                if (originalFence) {
                    return originalFence(tokens, idx, options, env, self);
                } else {
                    return self.renderToken(tokens, idx, options);
                }
            };

            return md;
        }
    };
}

export function deactivate() {
}

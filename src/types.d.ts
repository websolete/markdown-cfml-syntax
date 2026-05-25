declare module 'markdown-it' {
    interface MarkdownIt {
        utils: {
            escapeHtml: (str: string) => string;
        };
        renderer: {
            rules: {
                fence?: (tokens: any[], idx: number, options: any, env: any, self: any) => string;
            };
        };
    }
}

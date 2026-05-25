# Debug Test - Keyword Highlighting

Testing if keywords are being detected by highlight.js:

```cfml
function test() {
    var name = "test";
    return name;
}

component {
    if (true) {
        // comment
    } else {
        // else comment
    }
}
```

**What should happen:**
- Words `function`, `var`, `return`, `component`, `if`, `else` should have **red text on yellow background**
- If they don't show red/yellow, then highlight.js isn't detecting them as keywords
- If they do show red/yellow, then the issue is elsewhere in our CSS or rule ordering

# Test Hash Escaping in CFML Strings

## String Literal with Escaped Hashes

```cfml
// ❌ This should show ## as literal hashes inside the string (not CFML expressions)
writeOutput("<div style='background-color: ##f0f8ff; padding: 15px;'>Content</div>");

// ✅ This should show #variable# as a CFML expression
writeOutput("<div>Hello #userName#!</div>");

// ✅ Mixed: string with ## and expression with #variable#
var cssRule = "body { background: ##ffffff; color: #textColor#; }";

// ✅ Multiple escaped hashes in one string
var output = "##start## Content ##end##";

// ✅ Complex example
writeOutput("
    <style>
        .box {
            background: ##f0f8ff;
            border: 1px solid ##cccccc;
        }
    </style>
    <div class='box'>Hello #session.userName#!</div>
");
```

## Expected Results
- `##f0f8ff` should be highlighted as part of the string (not as CFML expression)
- `#userName#` should be highlighted as a CFML expression
- `#textColor#` should be highlighted as a CFML expression
- `#session.userName#` should be highlighted as a CFML expression

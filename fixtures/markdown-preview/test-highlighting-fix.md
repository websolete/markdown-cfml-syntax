# Test CFML Highlighting Improvements v1.5.0

## String Literal Escaping Test

```cfml
// ❌ WRONG - Unescaped # in literal string causes evaluation error
writeOutput("<div style='background-color: #f0f8ff; padding: 15px;'>string</div>");

// ✅ CORRECT - Properly escaped ## for literal hash
writeOutput("<div style='background-color: ##f0f8ff; padding: 15px;'>string</div>");

// CSS and JavaScript contexts requiring escaping
var cssRule = "body { background: ##ffffff; }";
var jsCode = "function hash() { return '##tag'; }";

// HTML attributes with colors
var htmlOutput = "<span style='color: ##3366cc;'>Blue Text</span>";
```

## Security Formatting Standards

```cfml
// Always use cfqueryparam/parameter binding
var users = queryExecute("
    SELECT userId, email
    FROM users
    WHERE departmentId = :deptId
", {
    "deptId": { "value": arguments.departmentId, "cfsqltype": "cf_sql_integer" }
});

// Proper output escaping
writeOutput(htmlEditFormat(userInput));
writeOutput(xmlFormat(xmlContent));

// Struct key validation
if (structKeyExists(form, "userInput")) {
    processInput(form.userInput);
}
```

## Keyword Context Test

```cfml
// Test that keywords aren't highlighted inside strings
var message = "This string contains keywords like function and component but they shouldn't be highlighted";
var sqlQuery = "SELECT * FROM string_table WHERE type = 'string'";

// But they should be highlighted in proper context
function testFunction() {
    var string = "value";  // 'string' should be highlighted as type, content should not
    component testComponent {
        // component should be highlighted
    }
}
```

## Advanced Context Tests

```cfml
// Mixed content with strings and keywords
if (len(trim(userInput)) GT 0 AND isValid("email", userInput)) {
    var result = "User provided valid email: " + userInput;
    writeOutput("Processing completed successfully");
}

// Function calls within strings (should not be highlighted)
var message = "Call the len() function to get string length";
var actualLength = len(message);  // len should be highlighted here

// Operators in different contexts
var comparison = (value1 EQ value2) AND (status CONTAINS "active");
var htmlContent = "<div class='status'>EQ and CONTAINS should not be highlighted here</div>";
```

# Progressive Test - Step 3: Function Detection

Testing the language definition with function detection added.

```cfml
function test() {
    var name = "John";
    var length = len(name);
    var trimmed = trim(name);
    var arr = arrayNew(1);
    var struct = structNew();
    var query = queryNew("col1,col2");
    var today = now();
    var formatted = dateFormat(today, "yyyy-mm-dd");

    if (length > 0) {
        return true;
    } else {
        return false;
    }
}

component name="MyComponent" {
    function init() {
        var data = "test";
        return this;
    }

    function getName() {
        return variables.name;
    }
}
```

Expected highlighting:
- **Keywords**: `function`, `var`, `if`, `return`, `else`, `component` should be blue
- **Built-ins**: `len`, `trim`, `arrayNew`, `structNew`, `queryNew`, `now`, `dateFormat` should be highlighted
- **Function names**: `test`, `init`, `getName` should be highlighted
- **Strings**: All quoted strings should be green
- **Types**: Any type annotations should be highlighted

This tests if function detection conflicts with keyword detection.

# Minimal Test - Basic Keywords Only

Testing the minimal highlight.js language definition with only 6 hardcoded keyword rules.

```cfml
function test() {
    var x = 1;
    if (x > 0) {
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
}
```

Expected highlighting:
- `function` should be blue (working)
- `var` should be blue (not working)
- `if` should be blue (not working)
- `return` should be blue (not working)
- `else` should be blue (working)
- `component` should be blue (working)

This minimal test will tell us if the issue is with our language definition or something else entirely.

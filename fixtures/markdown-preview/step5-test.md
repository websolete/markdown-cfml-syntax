# Progressive Test - Step 5: Variable Detection

Testing the language definition with basic variable detection added.

```cfml
function test() {
    var name = "John";
    var length = len(name);

    if (length > 0) {
        return variables.name;
    } else {
        return arguments.defaultValue;
    }
}

component name="MyComponent" {
    function init() {
        var data = "test";
        variables.name = data;
        this.initialized = true;
        return this;
    }

    function getName() {
        return variables.name;
    }

    function processArguments() {
        if (arguments.keyExists("name")) {
            return arguments.name;
        }
        return super.getName();
    }
}
```

**Critical Test**: Are `var`, `return`, `if`, `else`, `function`, `component` still highlighted as keywords?

Expected highlighting:
- **Keywords**: `function`, `var`, `if`, `return`, `else`, `component` - should still be blue/yellow
- **Scoped variables**: `variables.name`, `arguments.defaultValue`, `this.initialized`, `super.getName` - should be highlighted as variables
- **Function calls**: `len()`, `keyExists()`, `getName()` - should be highlighted as functions

If keywords stop working, we know variable detection was the problem.

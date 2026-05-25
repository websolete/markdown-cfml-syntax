# Function Name Test - Simple Case

Testing if function calls can be detected at all.

```cfml
test();
len();
getName();
```

Expected:
- `test` and `getName` should have red text with yellow background if `.hljs-title.function` is working
- `len` should have red text with cyan background as a built-in function

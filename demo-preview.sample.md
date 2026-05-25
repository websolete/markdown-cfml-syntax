# Markdown CFML Syntax Demo

Open this file in VS Code and use Markdown Preview to verify the extension's editor and preview highlighting.

## CFML

```cfml
component displayname="DemoComponent" {
    public string function greet(required string name) {
        return "Hello, #arguments.name#!";
    }
}
```

## CFScript

```cfscript
variables.nowValue = now();
writeOutput(dateTimeFormat(variables.nowValue, "yyyy-mm-dd HH:nn:ss"));
```

## ColdFusion Tag Syntax

```coldfusion
<cfset total = arrayLen([1, 2, 3])>
<cfif total GT 0>
    <cfoutput>#total# items found.</cfoutput>
</cfif>
```
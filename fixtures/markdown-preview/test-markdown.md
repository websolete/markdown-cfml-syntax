# Test CFML Syntax in Markdown

This should have syntax highlighting in the preview:

```cfml
<cfcomponent output="false" hint="Test component">
    <cffunction name="testFunction" access="public" returntype="string">
        <cfargument name="inputValue" type="string" required="true">

        <cfset var result = "">
        <cfloop index="i" from="1" to="5">
            <cfset result = result & arguments.inputValue & " ">
        </cfloop>

        <cfreturn trim(result)>
    </cffunction>
</cfcomponent>
```

```coldfusion
<cfquery name="getData" datasource="myDB">
    SELECT id, name, email
    FROM users
    WHERE active = <cfqueryparam value="1" cfsqltype="cf_sql_bit">
    ORDER BY name
</cfquery>

<cfoutput query="getData">
    <p>#name# - #email#</p>
</cfoutput>
```

This should also work:

```cfc
component {
    function init() {
        return this;
    }

    function getName() {
        return "Test Component";
    }
}
```

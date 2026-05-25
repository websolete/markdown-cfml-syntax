# CFML Syntax Highlighting Test

Testing the new highlight.js-based CFML syntax highlighting:

## Basic CFML Component

```cfml
component displayname="User" accessors="true" {

    property name="firstName" type="string" required="true";
    property name="lastName" type="string" required="true";
    property name="email" type="string" required="true";

    public function init(required string firstName, required string lastName, required string email) {
        variables.firstName = arguments.firstName;
        variables.lastName = arguments.lastName;
        variables.email = arguments.email;
        return this;
    }

    public string function getFullName() {
        return trim(variables.firstName & " " & variables.lastName);
    }

    public boolean function isValidEmail() {
        return isValid("email", variables.email);
    }
}
```

## CFML Tag Syntax

```cfml
<cfcomponent displayname="DataService">

    <cffunction name="getUsers" returntype="query" access="public">
        <cfargument name="department" type="string" required="false" default="">

        <cfquery name="qUsers" datasource="mydb">
            SELECT userId, firstName, lastName, email, department
            FROM users
            <cfif len(trim(arguments.department))>
                WHERE department = <cfqueryparam value="#arguments.department#" cfsqltype="cf_sql_varchar">
            </cfif>
            ORDER BY lastName, firstName
        </cfquery>

        <cfreturn qUsers>
    </cffunction>

    <cffunction name="processUserData" returntype="struct" access="public">
        <cfargument name="userData" type="array" required="true">

        <cfset var result = structNew()>
        <cfset result.processedCount = 0>
        <cfset result.errors = arrayNew(1)>

        <cfloop array="#arguments.userData#" index="user">
            <cftry>
                <cfif isStruct(user) AND structKeyExists(user, "email")>
                    <!--- Process valid user data --->
                    <cfset result.processedCount++>
                <cfelse>
                    <cfset arrayAppend(result.errors, "Invalid user data format")>
                </cfif>

                <cfcatch type="any">
                    <cfset arrayAppend(result.errors, cfcatch.message)>
                </cfcatch>
            </cftry>
        </cfloop>

        <cfreturn result>
    </cffunction>

</cfcomponent>
```

## Mixed CFML and HTML

```cfml
<cfoutput>
    <html>
    <head>
        <title>User Profile - #user.getFullName()#</title>
        <style>
            .user-profile { margin: 20px; padding: 15px; }
            .error { color: red; font-weight: bold; }
        </style>
    </head>
    <body>
        <div class="user-profile">
            <h1>Welcome, #user.firstName#!</h1>

            <cfif user.isValidEmail()>
                <p>Email: <a href="mailto:#user.email#">#user.email#</a></p>
            <cfelse>
                <p class="error">Invalid email address</p>
            </cfif>

            <cfloop from="1" to="#arrayLen(user.permissions)#" index="i">
                <p>Permission #i#: #user.permissions[i]#</p>
            </cfloop>
        </div>
    </body>
    </html>
</cfoutput>
```

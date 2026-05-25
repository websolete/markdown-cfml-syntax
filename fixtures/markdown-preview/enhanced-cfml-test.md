# CFML Enhanced Syntax Highlighting Test

This demonstrates the comprehensive CFML syntax highlighting now available in the enhanced extension v1.4.0.

## Script-based CFML Component

```cfml
component extends="base.Service" accessors="true" hint="Enhanced user service component" {

    property name="userDAO" inject="userDAO";
    property string name="defaultRole" default="user";

    public function init() {
        variables.settings = structNew();
        variables.userCache = arrayNew(1);
        return this;
    }

    public struct function getUserById(required numeric id) {
        var user = {};

        try {
            // Query with proper parameterization
            var qUser = queryExecute("
                SELECT id, username, email, created_date, status
                FROM users
                WHERE id = :userId AND status = :status
            ", {
                userId: {value: arguments.id, cfsqltype: "CF_SQL_INTEGER"},
                status: {value: "active", cfsqltype: "CF_SQL_VARCHAR"}
            });

            if (qUser.recordCount GT 0) {
                user = {
                    id: qUser.id,
                    username: trim(qUser.username),
                    email: lcase(qUser.email),
                    displayName: ucFirst(qUser.username),
                    createdDate: dateFormat(qUser.created_date, "mm/dd/yyyy"),
                    isActive: (qUser.status EQ "active")
                };

                // Enhanced security encoding
                user.safeUsername = encodeForHTML(user.username);
                user.emailHash = hash(user.email, "SHA-256");
            }

        } catch (database e) {
            writeLog(type="error", text="Database error in getUserById: #e.message#");
            throw(type="UserService.DatabaseError", message="Failed to retrieve user data");
        }

        return user;
    }

    public array function getActiveUsers() {
        var users = arrayNew(1);
        var userStructs = [];

        // Modern array processing with closures
        var activeUsers = queryExecute("SELECT * FROM users WHERE status = 'active'");

        for (var row in activeUsers) {
            var userData = {
                id: row.id,
                name: trim(row.username),
                lastLogin: dateAdd("d", -30, now())
            };

            arrayAppend(userStructs, userData);
        }

        // Filter users with recent activity
        var recentUsers = arrayFilter(userStructs, function(user) {
            return dateDiff("d", user.lastLogin, now()) LTE 30;
        });

        // Transform for display
        users = arrayMap(recentUsers, function(user) {
            return {
                displayText: "#user.name# (ID: #user.id#)",
                value: user.id,
                isRecent: true
            };
        });

        return users;
    }

    private boolean function validateUserData(required struct userData) {
        var isValid = true;

        // String validation
        if (!len(trim(userData.username)) OR len(userData.username) LT 3) {
            isValid = false;
        }

        // Email validation with regex
        if (!isValid("email", userData.email)) {
            isValid = false;
        }

        // Custom business rules
        if (structKeyExists(userData, "role") AND !listContains("admin,user,guest", userData.role)) {
            isValid = false;
        }

        return isValid;
    }
}
```

## Tag-based CFML Template

```cfml
<cfcomponent extends="BaseController" output="false" hint="User management controller">

    <cfproperty name="userService" inject="userService">

    <cffunction name="listUsers" access="public" returntype="void" output="true">
        <cfargument name="event" type="any" required="true">
        <cfargument name="rc" type="struct" required="true">
        <cfargument name="prc" type="struct" required="true">

        <cfset var users = []>
        <cfset var pageSize = 25>
        <cfset var currentPage = val(rc.page ?: 1)>

        <!--- Get user data with pagination --->
        <cftry>
            <cfquery name="qUsers" datasource="#getDatasource()#">
                SELECT u.id, u.username, u.email, u.created_date,
                       u.status, u.last_login, r.name as role_name
                FROM users u
                LEFT JOIN roles r ON u.role_id = r.id
                WHERE 1=1
                <cfif structKeyExists(rc, "status") AND len(trim(rc.status))>
                    AND u.status = <cfqueryparam value="#rc.status#" cfsqltype="CF_SQL_VARCHAR">
                </cfif>
                <cfif structKeyExists(rc, "search") AND len(trim(rc.search))>
                    AND (u.username LIKE <cfqueryparam value="%#rc.search#%" cfsqltype="CF_SQL_VARCHAR">
                         OR u.email LIKE <cfqueryparam value="%#rc.search#%" cfsqltype="CF_SQL_VARCHAR">)
                </cfif>
                ORDER BY u.created_date DESC
                LIMIT #pageSize# OFFSET #(currentPage - 1) * pageSize#
            </cfquery>

            <!--- Process results --->
            <cfloop query="qUsers">
                <cfset var userData = {
                    id: qUsers.id,
                    username: htmlEditFormat(qUsers.username),
                    email: qUsers.email,
                    displayName: ucFirst(qUsers.username),
                    status: qUsers.status,
                    roleName: qUsers.role_name ?: "No Role",
                    createdDate: dateFormat(qUsers.created_date, "mm/dd/yyyy"),
                    lastLogin: isDate(qUsers.last_login) ? dateFormat(qUsers.last_login, "mm/dd/yyyy") : "Never",
                    canEdit: (qUsers.status NEQ "deleted" AND variables.userService.hasPermission("user.edit")),
                    cssClass: (qUsers.status EQ "active") ? "user-active" : "user-inactive"
                }>

                <cfset arrayAppend(users, userData)>
            </cfloop>

            <cfcatch type="database">
                <cflog type="error" text="Database error in listUsers: #cfcatch.message#">
                <cfset prc.error = "Unable to load user data. Please try again.">
                <cfset users = []>
            </cfcatch>
        </cftry>

        <!--- Set view data --->
        <cfset prc.users = users>
        <cfset prc.currentPage = currentPage>
        <cfset prc.totalPages = ceiling(qUsers.recordCount / pageSize)>
        <cfset prc.searchTerm = rc.search ?: "">
        <cfset prc.statusFilter = rc.status ?: "">

        <!--- Security headers --->
        <cfheader name="X-Content-Type-Options" value="nosniff">
        <cfheader name="X-Frame-Options" value="DENY">

    </cffunction>

    <cffunction name="saveUser" access="public" returntype="void" output="false">
        <cfargument name="event" type="any" required="true">
        <cfargument name="rc" type="struct" required="true">
        <cfargument name="prc" type="struct" required="true">

        <cfset var result = {success: false, message: ""}>
        <cfset var userId = val(rc.id ?: 0)>

        <cfif NOT variables.userService.validateUserData(rc)>
            <cfset result.message = "Invalid user data provided">
            <cfreturn>
        </cfif>

        <cftransaction>
            <cftry>
                <cfif userId GT 0>
                    <!--- Update existing user --->
                    <cfupdate datasource="#getDatasource()#"
                              tablename="users"
                              formfields="username,email,status,role_id"
                              where="id = #userId#">
                <cfelse>
                    <!--- Create new user --->
                    <cfinsert datasource="#getDatasource()#"
                              tablename="users"
                              formfields="username,email,status,role_id">
                </cfif>

                <cfset result.success = true>
                <cfset result.message = "User saved successfully">

                <cfcatch type="any">
                    <cftransaction action="rollback">
                    <cflog type="error" text="Error saving user: #cfcatch.message#">
                    <cfset result.message = "Failed to save user data">
                </cfcatch>
            </cftry>
        </cftransaction>

        <cfcontent type="application/json" reset="true">
        <cfoutput>#serializeJSON(result)#</cfoutput>
        <cfabort>
    </cffunction>

</cfcomponent>
```

## Mixed CFML and HTML

```cfml
<!DOCTYPE html>
<html lang="en">
<head>
    <title>#encodeForHTML(prc.pageTitle)#</title>
    <meta charset="utf-8">
    <cfif structKeyExists(prc, "metaDescription")>
        <meta name="description" content="#encodeForHTMLAttribute(prc.metaDescription)#">
    </cfif>
</head>
<body>
    <cfoutput>
        <div class="container">
            <h1>#encodeForHTML(prc.title)#</h1>

            <cfif arrayLen(prc.users) GT 0>
                <table class="user-table">
                    <thead>
                        <tr>
                            <th>Username</th>
                            <th>Email</th>
                            <th>Status</th>
                            <th>Created</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        <cfloop array="#prc.users#" index="user">
                            <tr class="#user.cssClass#">
                                <td>#user.username#</td>
                                <td><a href="mailto:#encodeForHTMLAttribute(user.email)#">#encodeForHTML(user.email)#</a></td>
                                <td>
                                    <span class="status-badge status-#lcase(user.status)#">
                                        #ucFirst(user.status)#
                                    </span>
                                </td>
                                <td>#user.createdDate#</td>
                                <td>
                                    <cfif user.canEdit>
                                        <a href="/admin/users/edit/#user.id#" class="btn btn-sm">Edit</a>
                                    </cfif>
                                    <cfif user.status NEQ "deleted">
                                        <button onclick="confirmDelete(#user.id#, '#jsStringFormat(user.username)#')"
                                                class="btn btn-sm btn-danger">Delete</button>
                                    </cfif>
                                </td>
                            </tr>
                        </cfloop>
                    </tbody>
                </table>
            <cfelse>
                <div class="alert alert-info">
                    <p>No users found matching your criteria.</p>
                </div>
            </cfif>

            <!--- Pagination --->
            <cfif prc.totalPages GT 1>
                <nav class="pagination-nav">
                    <ul class="pagination">
                        <cfloop from="1" to="#prc.totalPages#" index="pageNum">
                            <li class="<cfif pageNum EQ prc.currentPage>active</cfif>">
                                <a href="?page=#pageNum#<cfif len(prc.searchTerm)>&search=#urlEncodedFormat(prc.searchTerm)#</cfif>">
                                    #pageNum#
                                </a>
                            </li>
                        </cfloop>
                    </ul>
                </nav>
            </cfif>
        </div>
    </cfoutput>

    <script type="text/javascript">
        function confirmDelete(userId, username) {
            if (confirm('Are you sure you want to delete user "' + username + '"?')) {
                fetch('/admin/users/delete/' + userId, {
                    method: 'DELETE',
                    headers: {
                        'Content-Type': 'application/json',
                        'X-CSRF-Token': '#encodeForJavaScript(csrfToken)#'
                    }
                })
                .then(response => response.json())
                .then(data => {
                    if (data.success) {
                        location.reload();
                    } else {
                        alert('Error: ' + data.message);
                    }
                });
            }
        }
    </script>
</body>
</html>
```

## Key Enhanced Features Demonstrated

1. **Comprehensive CFML Tags**: `cfcomponent`, `cffunction`, `cfreturn`, `cfquery`, `cfqueryparam`, etc.
2. **Built-in Functions**: All major CFML functions including string, array, struct, date, security functions
3. **User-Defined Functions**: Custom function calls like `getUserById()`, `validateUserData()`
4. **Security Functions**: `encodeForHTML()`, `encodeForHTMLAttribute()`, `encodeForJavaScript()`
5. **Modern CFML Features**: Closures, array methods, member functions
6. **Operators**: CFML-specific operators like `EQ`, `NEQ`, `GT`, `LTE`, etc.
7. **Variable Scopes**: `variables`, `arguments`, `local`, `this`, `prc`, etc.
8. **Data Types**: All CFML data types with proper highlighting
9. **Mixed Syntax**: Both script-based and tag-based CFML in the same document

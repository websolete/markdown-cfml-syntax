# Enhanced CFML Syntax Highlighting Test v1.5.1

Testing the improved highlight.js-based CFML syntax highlighting:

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

## Expected Highlighting Results

**Should be highlighted (v1.5.1 improvements):**

### ✅ **Keywords**
- `var` (variable declaration)
- `local` (scope declaration)
- `function`, `component`, `property`
- `public`, `private`, `required`
- `if`, `for`, `try`, `catch`, `return`

### ✅ **Built-in Functions**
- `structNew()`, `arrayNew()`
- `queryExecute()`, `trim()`, `lcase()`, `ucFirst()`
- `dateFormat()`, `dateAdd()`, `dateDiff()`, `now()`
- `encodeForHTML()`, `hash()`, `writeLog()`
- `arrayAppend()`, `arrayFilter()`, `arrayMap()`
- `len()`, `isValid()`, `structKeyExists()`, `listContains()`

### ✅ **User-defined Functions**
- `init()`, `getUserById()`, `getActiveUsers()`, `validateUserData()`

### ✅ **Attributes in Query Parameters**
- `value` (in query parameter structs)
- `cfsqltype` (SQL type specifications)
- `type`, `text` (in writeLog calls)

### ✅ **Hash Expressions**
- `#e.message#`, `#user.name#`, `#user.id#`

### ✅ **Data Types & Literals**
- `struct`, `array`, `boolean`, `numeric`, `string`
- `true`, `false`, `null`

### ✅ **Operators**
- `GT`, `LT`, `LTE`, `EQ`, `AND`, `OR`

This test validates the comprehensive CFML language support in v1.5.1!

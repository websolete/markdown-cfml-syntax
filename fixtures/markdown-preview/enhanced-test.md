# CFML Syntax Highlighting Test - v1.6.3

This test file verifies all the syntax highlighting improvements are working correctly.

## Enhanced Test Cases

```cfml
component name="UserService" extends="BaseService" {

    // This is a comment - should be green
    var datasource = "myDB";
    var userQuery = "";

    function init() {
        return this;
    }

    function getUser(required string userID) {
        userQuery = queryExecute("
            SELECT userID, firstName, lastName, email
            FROM users
            WHERE userID = :userID
        ", {
            userID: arguments.userID,
            active: true,
            lastLogin: now()
        }, {
            datasource: datasource,
            returntype: "array"
        });

        if (userQuery.recordCount > 0) {
            return userQuery;
        } else {
            throw(type="UserNotFound", message="User #arguments.userID# not found");
        }
    }

    function createUser(required struct userData) {
        var newUserID = createUUID();
        var insertResult = "";

        insertResult = queryExecute("
            INSERT INTO users (userID, firstName, lastName, email, createdDate)
            VALUES (:userID, :firstName, :lastName, :email, :createdDate)
        ", {
            userID: newUserID,
            firstName: userData.firstName,
            lastName: userData.lastName,
            email: userData.email,
            createdDate: now()
        }, {
            datasource: datasource
        });

        return newUserID;
    }
}
```

## What Should Be Highlighted

**Keywords** (Blue #569cd6):
- `component`, `function`, `var`, `if`, `else`, `return`

**Attributes** (Light Blue #9cdcfe):
- `name="UserService"` - the `name` attribute should be light blue
- `extends="BaseService"` - the `extends` attribute should be light blue
- Struct keys like `userID:`, `active:`, `datasource:` should be light blue

**Strings** (Orange-brown #ce9178):
- `"UserService"`, `"BaseService"`, `"myDB"`, etc.

**Comments** (Green #6a9955):
- `// This is a comment - should be green`

**Built-in Functions** (Yellow #dcdcaa):
- `queryExecute`, `createUUID`, `now`, `throw`

**User Functions** (Yellow #dcdcaa):
- `getUser`, `createUser`, `init`

**Variables** (Light Blue #9cdcfe):
- `datasource`, `userQuery`, `userData`, `arguments.userID`

**Types** (Teal #4ec9b0):
- `string`, `struct`

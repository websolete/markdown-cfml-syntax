# CFML Color Test - VS Code Style

This test file verifies that the new VS Code-style colors are working in markdown preview.

```cfml
component name="UserService" extends="BaseService" {

    // This is a comment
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
            userID: arguments.userID
        }, {
            datasource: datasource
        });

        if (userQuery.recordCount > 0) {
            return userQuery;
        } else {
            throw(type="UserNotFound", message="User #arguments.userID# not found");
        }
    }

    function createUser(required struct userData) {
        var newUserID = createUUID();

        queryExecute("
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

**Expected Colors (VS Code style):**
- Keywords (`component`, `function`, `var`, `if`, `else`): **Blue** (#569cd6)
- Strings (`"UserService"`, `"myDB"`): **Orange-brown** (#ce9178)
- Comments (`// This is a comment`): **Green** (#6a9955)
- Built-in functions (`queryExecute`, `createUUID`, `now`): **Yellow** (#dcdcaa)
- Variables (`datasource`, `userQuery`, `userData`): **Light blue** (#9cdcfe)
- Numbers and types: **Light green** (#b5cea8) and **Teal** (#4ec9b0)

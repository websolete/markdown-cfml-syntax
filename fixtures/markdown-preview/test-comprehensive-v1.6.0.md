# Comprehensive CFML Syntax Highlighting Test v1.6.0

Testing the enhanced highlight.js-based CFML syntax highlighting with KamasamaK-inspired improvements:

## Script-based CFML Component with OOP Features

```cfml
component extends="base.BaseService" implements="IUserService"
         accessors="true" persistent="true" table="users"
         hint="Enhanced user service with advanced OOP features" {

    // Properties with comprehensive attribute usage
    property name="userDAO" inject="userDAO" hint="Data access object";
    property string name="defaultRole" default="user" length="50";
    property numeric name="maxRetries" default="3" range="1,10";
    property boolean name="enableCache" default="true";
    property array name="permissions" default="#[]#";

    // Constructor with parameter validation
    public function init(required string configPath = "config/app.properties") {
        variables.settings = structNew("ordered");
        variables.userCache = arrayNew(1);
        variables.logger = createObject("component", "utils.Logger");

        // Load configuration with error handling
        try {
            if (fileExists(expandPath(arguments.configPath))) {
                variables.config = deserializeJSON(fileRead(arguments.configPath));
            } else {
                throw(type="ConfigurationError", message="Config file not found: #arguments.configPath#");
            }
        } catch (any e) {
            writeLog(type="error", text="Config load failed: #e.message#");
            variables.config = getDefaultConfig();
        }

        return this;
    }

    // Enhanced user retrieval with caching and validation
    public struct function getUserById(required numeric id, boolean useCache = true) {
        var user = {};
        var cacheKey = "user_#arguments.id#";

        // Input validation using isValid()
        if (!isValid("integer", arguments.id) OR arguments.id LTE 0) {
            throw(type="ValidationError", message="Invalid user ID: #arguments.id#");
        }

        // Check cache first if enabled
        if (arguments.useCache AND variables.enableCache) {
            user = getCachedUser(cacheKey);
            if (!structIsEmpty(user)) {
                writeLog(type="info", text="Cache hit for user #arguments.id#");
                return user;
            }
        }

        try {
            // Enhanced query with comprehensive parameterization
            var qUser = queryExecute("
                SELECT u.id, u.username, u.email, u.first_name, u.last_name,
                       u.created_date, u.modified_date, u.status, u.role_id,
                       r.name as role_name, r.permissions
                FROM users u
                INNER JOIN roles r ON u.role_id = r.id
                WHERE u.id = :userId
                  AND u.status IN (:activeStatus, :pendingStatus)
                  AND u.deleted_flag = :deletedFlag
            ", {
                userId: {value: arguments.id, cfsqltype: "CF_SQL_INTEGER"},
                activeStatus: {value: "active", cfsqltype: "CF_SQL_VARCHAR", maxlength: 20},
                pendingStatus: {value: "pending", cfsqltype: "CF_SQL_VARCHAR", maxlength: 20},
                deletedFlag: {value: false, cfsqltype: "CF_SQL_BIT"}
            }, {
                datasource: variables.config.datasource,
                timeout: 30,
                cachedwithin: createTimeSpan(0, 0, 15, 0)
            });

            if (qUser.recordCount GT 0) {
                // Comprehensive user object construction
                user = {
                    id: qUser.id,
                    username: trim(qUser.username),
                    email: lCase(qUser.email),
                    fullName: "#trim(qUser.first_name)# #trim(qUser.last_name)#",
                    displayName: len(qUser.first_name) ? ucFirst(qUser.first_name) : ucFirst(qUser.username),
                    createdDate: dateTimeFormat(qUser.created_date, "yyyy-mm-dd HH:nn:ss"),
                    modifiedDate: dateTimeFormat(qUser.modified_date, "yyyy-mm-dd HH:nn:ss"),
                    isActive: (qUser.status EQ "active"),
                    isPending: (qUser.status EQ "pending"),
                    role: {
                        id: qUser.role_id,
                        name: qUser.role_name,
                        permissions: deserializeJSON(qUser.permissions ?: "[]")
                    }
                };

                // Enhanced security encoding for different contexts
                user.safeUsername = encodeForHTML(user.username);
                user.safeEmail = encodeForHTMLAttribute(user.email);
                user.emailHash = hash(user.email, "SHA-256");
                user.urlSafeUsername = encodeForURL(user.username);
                user.jsSafeUsername = encodeForJavaScript(user.username);

                // Additional computed properties
                user.initials = getInitials(user.fullName);
                user.accountAge = dateDiff("d", user.createdDate, now());
                user.isRecentlyModified = dateDiff("h", user.modifiedDate, now()) LTE 24;

                // Cache the user object if caching is enabled
                if (variables.enableCache) {
                    setCachedUser(cacheKey, user);
                }

            } else {
                throw(type="UserNotFound", message="User with ID #arguments.id# not found");
            }

        } catch (database e) {
            writeLog(type="error", text="Database error in getUserById: #e.message# | Detail: #e.detail#");
            throw(type="UserService.DatabaseError",
                  message="Failed to retrieve user data",
                  detail="Database connection or query execution failed");
        } catch (any e) {
            writeLog(type="error", text="Unexpected error in getUserById: #e.message#");
            rethrow;
        }

        return user;
    }

    // Advanced user search with dynamic filtering
    public query function searchUsers(
        string searchTerm = "",
        string role = "",
        array statuses = ["active"],
        numeric maxResults = 50,
        numeric startRow = 1,
        string sortColumn = "username",
        string sortDirection = "ASC"
    ) {
        var sql = "
            SELECT u.id, u.username, u.email, u.first_name, u.last_name,
                   u.status, r.name as role_name
            FROM users u
            INNER JOIN roles r ON u.role_id = r.id
            WHERE u.deleted_flag = :deletedFlag
        ";

        var params = {
            deletedFlag: {value: false, cfsqltype: "CF_SQL_BIT"}
        };

        // Dynamic WHERE clause construction
        if (len(trim(arguments.searchTerm))) {
            sql &= " AND (u.username LIKE :searchTerm
                          OR u.email LIKE :searchTerm
                          OR u.first_name LIKE :searchTerm
                          OR u.last_name LIKE :searchTerm)";
            params.searchTerm = {
                value: "%#arguments.searchTerm#%",
                cfsqltype: "CF_SQL_VARCHAR",
                maxlength: 255
            };
        }

        if (len(trim(arguments.role))) {
            sql &= " AND r.name = :roleName";
            params.roleName = {
                value: arguments.role,
                cfsqltype: "CF_SQL_VARCHAR",
                maxlength: 50
            };
        }

        if (arrayLen(arguments.statuses)) {
            sql &= " AND u.status IN (:statusList)";
            params.statusList = {
                value: arrayToList(arguments.statuses),
                cfsqltype: "CF_SQL_VARCHAR",
                list: true
            };
        }

        // Dynamic ORDER BY with validation
        var validSortColumns = ["username", "email", "first_name", "last_name", "status", "created_date"];
        var validSortDirections = ["ASC", "DESC"];

        if (arrayFindNoCase(validSortColumns, arguments.sortColumn) AND
            arrayFindNoCase(validSortDirections, arguments.sortDirection)) {
            sql &= " ORDER BY u.#arguments.sortColumn# #arguments.sortDirection#";
        } else {
            sql &= " ORDER BY u.username ASC";
        }

        return queryExecute(sql, params, {
            datasource: variables.config.datasource,
            maxrows: arguments.maxResults,
            startrow: arguments.startRow,
            timeout: 45
        });
    }

    // Utility functions with various CFML constructs
    private function getCachedUser(required string cacheKey) {
        if (structKeyExists(variables.userCache, arguments.cacheKey)) {
            return variables.userCache[arguments.cacheKey];
        }
        return {};
    }

    private function setCachedUser(required string cacheKey, required struct userData) {
        variables.userCache[arguments.cacheKey] = duplicate(arguments.userData);
    }

    private string function getInitials(required string fullName) {
        var parts = listToArray(arguments.fullName, " ");
        var initials = "";

        for (var part in parts) {
            if (len(trim(part))) {
                initials &= uCase(left(part, 1));
            }
        }

        return initials;
    }

    private struct function getDefaultConfig() {
        return {
            datasource: "defaultDSN",
            cacheTimeout: 300,
            maxRetries: 3,
            enableLogging: true
        };
    }
}
```

## Tag-based CFML with Complex Logic

```cfml
<cfcomponent displayname="TagBasedUserProcessor" hint="Demonstrates tag-based CFML syntax">

    <cfproperty name="processingQueue" type="array" default="#[]#">
    <cfproperty name="errorLog" type="array" default="#[]#">

    <cffunction name="processUserBatch" access="public" returntype="struct"
                hint="Process a batch of users with comprehensive error handling">
        <cfargument name="userIds" type="array" required="true" hint="Array of user IDs to process">
        <cfargument name="operation" type="string" required="true" hint="Operation to perform">
        <cfargument name="options" type="struct" default="#{}#" hint="Processing options">

        <cfset var result = {}>
        <cfset var processedCount = 0>
        <cfset var errorCount = 0>
        <cfset var startTime = getTickCount()>

        <!--- Initialize result structure --->
        <cfset result = {
            success: true,
            processedCount: 0,
            errorCount: 0,
            errors: [],
            processingTime: 0,
            details: []
        }>

        <!--- Validate input parameters --->
        <cfif NOT isArray(arguments.userIds) OR arrayLen(arguments.userIds) EQ 0>
            <cfthrow type="ValidationError" message="userIds must be a non-empty array">
        </cfif>

        <cfif NOT listFindNoCase("create,update,delete,activate,deactivate", arguments.operation)>
            <cfthrow type="ValidationError" message="Invalid operation: #arguments.operation#">
        </cfif>

        <!--- Begin transaction for data consistency --->
        <cftransaction>
            <cftry>
                <!--- Loop through user IDs with error handling --->
                <cfloop array="#arguments.userIds#" index="userId">
                    <cftry>
                        <!--- Validate user ID --->
                        <cfif NOT isNumeric(userId) OR userId LTE 0>
                            <cfthrow type="ValidationError" message="Invalid user ID: #userId#">
                        </cfif>

                        <!--- Perform operation based on type --->
                        <cfswitch expression="#arguments.operation#">
                            <cfcase value="update">
                                <cfset processUserUpdate(userId, arguments.options)>
                            </cfcase>
                            <cfcase value="delete">
                                <cfset processUserDelete(userId, arguments.options)>
                            </cfcase>
                            <cfcase value="activate">
                                <cfset processUserStatusChange(userId, "active", arguments.options)>
                            </cfcase>
                            <cfcase value="deactivate">
                                <cfset processUserStatusChange(userId, "inactive", arguments.options)>
                            </cfcase>
                            <cfdefaultcase>
                                <cfthrow type="UnsupportedOperation" message="Operation #arguments.operation# not implemented">
                            </cfdefaultcase>
                        </cfswitch>

                        <cfset processedCount++>
                        <cfset arrayAppend(result.details, {
                            userId: userId,
                            operation: arguments.operation,
                            status: "success",
                            timestamp: now()
                        })>

                    <cfcatch type="any">
                        <cfset errorCount++>
                        <cfset arrayAppend(result.errors, {
                            userId: userId,
                            operation: arguments.operation,
                            error: {
                                type: cfcatch.type,
                                message: cfcatch.message,
                                detail: cfcatch.detail ?: ""
                            },
                            timestamp: now()
                        })>

                        <!--- Log the error --->
                        <cflog type="error"
                               text="Error processing user #userId# with operation '#arguments.operation#': #cfcatch.message#"
                               application="true">
                    </cfcatch>
                </cfloop>

            <cfcatch type="any">
                <!--- Transaction-level error occurred --->
                <cftransaction action="rollback">
                <cfset result.success = false>
                <cfset result.transactionError = {
                    type: cfcatch.type,
                    message: cfcatch.message,
                    detail: cfcatch.detail ?: ""
                }>
                <cfrethrow>
            </cfcatch>
            </cftry>
        </cftransaction>

        <!--- Finalize result --->
        <cfset result.processedCount = processedCount>
        <cfset result.errorCount = errorCount>
        <cfset result.processingTime = getTickCount() - startTime>
        <cfset result.success = (errorCount EQ 0)>

        <cfreturn result>
    </cffunction>

    <cffunction name="generateUserReport" access="public" returntype="void"
                hint="Generate comprehensive user reports in multiple formats">
        <cfargument name="reportType" type="string" required="true" hint="Type of report to generate">
        <cfargument name="outputFormat" type="string" default="html" hint="Output format (html, pdf, excel)">
        <cfargument name="dateRange" type="struct" required="false" hint="Date range for filtering">

        <!--- Query for report data with dynamic filtering --->
        <cfquery name="qReportData" datasource="#application.datasource#" timeout="60">
            SELECT u.id, u.username, u.email, u.first_name, u.last_name,
                   u.created_date, u.last_login, u.status, r.name as role_name,
                   COUNT(l.id) as login_count
            FROM users u
            LEFT JOIN roles r ON u.role_id = r.id
            LEFT JOIN user_logins l ON u.id = l.user_id
            WHERE u.deleted_flag = <cfqueryparam value="false" cfsqltype="CF_SQL_BIT">

            <cfif structKeyExists(arguments, "dateRange") AND
                  structKeyExists(arguments.dateRange, "startDate") AND
                  isDate(arguments.dateRange.startDate)>
                AND u.created_date >= <cfqueryparam value="#arguments.dateRange.startDate#" cfsqltype="CF_SQL_TIMESTAMP">
            </cfif>

            <cfif structKeyExists(arguments, "dateRange") AND
                  structKeyExists(arguments.dateRange, "endDate") AND
                  isDate(arguments.dateRange.endDate)>
                AND u.created_date <= <cfqueryparam value="#arguments.dateRange.endDate#" cfsqltype="CF_SQL_TIMESTAMP">
            </cfif>

            GROUP BY u.id, u.username, u.email, u.first_name, u.last_name,
                     u.created_date, u.last_login, u.status, r.name
            ORDER BY u.created_date DESC
        </cfquery>

        <!--- Generate output based on format --->
        <cfswitch expression="#arguments.outputFormat#">
            <cfcase value="html">
                <cfset generateHTMLReport(qReportData, arguments.reportType)>
            </cfcase>
            <cfcase value="pdf">
                <cfset generatePDFReport(qReportData, arguments.reportType)>
            </cfcase>
            <cfcase value="excel">
                <cfset generateExcelReport(qReportData, arguments.reportType)>
            </cfcase>
            <cfdefaultcase>
                <cfthrow type="UnsupportedFormat" message="Output format '#arguments.outputFormat#' is not supported">
            </cfdefaultcase>
        </cfswitch>
    </cffunction>

    <!--- Complex query with multiple joins and subqueries --->
    <cffunction name="getUserStatistics" access="public" returntype="query" hint="Get comprehensive user statistics">
        <cfquery name="qUserStats" datasource="#application.datasource#">
            WITH user_activity AS (
                SELECT user_id,
                       COUNT(*) as total_logins,
                       MAX(login_date) as last_login,
                       MIN(login_date) as first_login
                FROM user_logins
                WHERE login_date >= <cfqueryparam value="#dateAdd('m', -6, now())#" cfsqltype="CF_SQL_TIMESTAMP">
                GROUP BY user_id
            ),
            user_permissions AS (
                SELECT u.id as user_id,
                       COUNT(p.id) as permission_count,
                       STRING_AGG(p.name, ', ') as permission_list
                FROM users u
                INNER JOIN role_permissions rp ON u.role_id = rp.role_id
                INNER JOIN permissions p ON rp.permission_id = p.id
                GROUP BY u.id
            )
            SELECT u.id, u.username, u.email, u.status,
                   r.name as role_name,
                   COALESCE(ua.total_logins, 0) as total_logins,
                   ua.last_login,
                   ua.first_login,
                   COALESCE(up.permission_count, 0) as permission_count,
                   up.permission_list,
                   CASE
                       WHEN ua.last_login IS NULL THEN 'Never Logged In'
                       WHEN ua.last_login < <cfqueryparam value="#dateAdd('d', -30, now())#" cfsqltype="CF_SQL_TIMESTAMP">
                           THEN 'Inactive'
                       WHEN ua.last_login >= <cfqueryparam value="#dateAdd('d', -7, now())#" cfsqltype="CF_SQL_TIMESTAMP">
                           THEN 'Very Active'
                       ELSE 'Moderately Active'
                   END as activity_level
            FROM users u
            LEFT JOIN roles r ON u.role_id = r.id
            LEFT JOIN user_activity ua ON u.id = ua.user_id
            LEFT JOIN user_permissions up ON u.id = up.user_id
            WHERE u.deleted_flag = <cfqueryparam value="false" cfsqltype="CF_SQL_BIT">
            ORDER BY u.username
        </cfquery>

        <cfreturn qUserStats>
    </cffunction>

</cfcomponent>
```

## Mixed CFML Syntax Examples

```cfml
<!--- Complex cfloop examples with nested logic --->
<cfset userRoles = ["admin", "moderator", "user", "guest"]>
<cfset permissions = {}>

<cfloop array="#userRoles#" index="role">
    <cfset permissions[role] = []>

    <cfswitch expression="#role#">
        <cfcase value="admin">
            <cfset arrayAppend(permissions[role], "read")>
            <cfset arrayAppend(permissions[role], "write")>
            <cfset arrayAppend(permissions[role], "delete")>
            <cfset arrayAppend(permissions[role], "manage_users")>
        </cfcase>
        <cfcase value="moderator">
            <cfset arrayAppend(permissions[role], "read")>
            <cfset arrayAppend(permissions[role], "write")>
            <cfset arrayAppend(permissions[role], "moderate")>
        </cfcase>
        <cfcase value="user">
            <cfset arrayAppend(permissions[role], "read")>
            <cfset arrayAppend(permissions[role], "write_own")>
        </cfcase>
        <cfdefaultcase>
            <cfset arrayAppend(permissions[role], "read")>
        </cfdefaultcase>
    </cfswitch>
</cfloop>

<!--- Advanced string manipulation and validation --->
<cfset emailList = "user@example.com,admin@test.org,invalid-email,moderator@site.net">
<cfset validEmails = []>
<cfset invalidEmails = []>

<cfloop list="#emailList#" index="email" delimiters=",">
    <cfset email = trim(email)>

    <cfif isValid("email", email)>
        <cfset arrayAppend(validEmails, {
            email: email,
            domain: listLast(email, "@"),
            username: listFirst(email, "@"),
            isValidDomain: (listLast(email, "@") CONTAINS ".")
        })>
    <cfelse>
        <cfset arrayAppend(invalidEmails, email)>
    </cfif>
</cfloop>

<!--- File operations with error handling --->
<cftry>
    <cfif directoryExists(expandPath("./temp"))>
        <cfdirectory action="list" directory="#expandPath('./temp')#" name="qTempFiles" filter="*.log">

        <cfloop query="qTempFiles">
            <cfif dateDiff("d", qTempFiles.dateLastModified, now()) GT 30>
                <cffile action="delete" file="#qTempFiles.directory#/#qTempFiles.name#">
                <cflog text="Deleted old temp file: #qTempFiles.name#" type="information">
            </cfif>
        </cfloop>
    </cfif>

<cfcatch type="any">
    <cflog text="Error during temp file cleanup: #cfcatch.message#" type="error">
</cfcatch>
</cftry>

<!--- Hash expressions in various contexts --->
<cfoutput>
    <h2>User Dashboard for #encodeForHTML(session.user.username)#</h2>
    <p>Welcome back! You have #arrayLen(session.user.notifications)# new notifications.</p>
    <p>Last login: #dateTimeFormat(session.user.lastLogin, "mmmm d, yyyy 'at' h:nn tt")#</p>

    <cfif session.user.role EQ "admin">
        <div class="admin-panel">
            <h3>Administration</h3>
            <p>System uptime: #dateDiff("h", application.startTime, now())# hours</p>
            <p>Active users: #structCount(application.activeSessions)#</p>
        </div>
    </cfif>
</cfoutput>
```

This test document demonstrates the enhanced highlighting with:

1. **Comprehensive OOP features** - Components, interfaces, properties with extensive attributes
2. **Advanced query operations** - Complex SQL with CTEs, parameterization, dynamic filtering
3. **Enhanced function definitions** - Parameter validation, comprehensive error handling
4. **Tag-based syntax** - Complex cfloop, cfswitch, cfquery constructs
5. **Mixed syntax examples** - Hash expressions, file operations, validation
6. **Security practices** - Encoding functions, parameterized queries
7. **Modern CFML features** - Array/struct functions, closures, advanced validation

The improved highlight.js definition should now provide much better colorization of:
- Built-in functions vs user functions
- CFML-specific attributes and tags
- Template variables (hash expressions)
- Operators and keywords
- Different variable scopes
- Component and function definitions

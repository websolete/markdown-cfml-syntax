import { HLJSApi, Language } from 'highlight.js';

/**
 * Enhanced CFML/ColdFusion language definition for highlight.js
 * Based on analysis of KamasamaK.vscode-cfml for comprehensive syntax support
 * Supports both tag-based and script-based CFML syntax with improved accuracy
 */
export function cfmlLanguage(hljs: HLJSApi): Language {
    // Enhanced CFML built-in functions
    const CFML_BUILT_INS = [
        'arrayNew', 'arrayLen', 'arrayAppend', 'arrayPrepend', 'arrayInsertAt', 'arrayDeleteAt',
        'arraySort', 'arrayToList', 'arraySlice', 'arrayResize', 'arraySet', 'arraySwap',
        'arrayContains', 'arrayFind', 'arrayFindNoCase', 'arrayIndexExists', 'arrayIsEmpty',
        'arrayMax', 'arrayMin', 'arraySum', 'arrayAvg', 'arrayEach', 'arrayFilter',
        'arrayMap', 'arrayReduce', 'arraySome', 'arrayEvery', 'arrayMerge', 'arrayClone',
        'structNew', 'structKeyExists', 'structDelete', 'structClear', 'structCount',
        'structIsEmpty', 'structKeyList', 'structKeyArray', 'structCopy', 'structAppend',
        'structUpdate', 'structInsert', 'structFind', 'structFindKey', 'structFindValue',
        'len', 'trim', 'ltrim', 'rtrim', 'left', 'right', 'mid', 'find', 'findNoCase',
        'replace', 'replaceNoCase', 'replaceList', 'replaceListNoCase', 'uCase', 'lCase',
        'capitalize', 'reverse', 'repeatString', 'removeChars', 'insertString',
        'chr', 'asc', 'val', 'isNumeric', 'isDate', 'isValid', 'isArray',
        'isQuery', 'isSimpleValue', 'isBinary', 'isBoolean', 'isCustomFunction',
        'isObject', 'isInstanceOf', 'getMetadata', 'toString', 'javacast',
        'queryNew', 'queryAddRow', 'queryAddColumn', 'querySetCell', 'queryGetCell',
        'queryDeleteRow', 'queryRowData', 'queryColumnData', 'queryRecordCount',
        'queryCurrentRow', 'queryExecute', 'queryGetResult', 'quotedValueList',
        'valueList', 'queryConvertForGrid', 'queryFilter', 'queryMap', 'queryReduce',
        'now', 'createDate', 'createTime', 'createDateTime', 'createODBCDate',
        'createODBCTime', 'createODBCDateTime', 'parseDateTime', 'lsParseDateTime',
        'dateFormat', 'timeFormat', 'lsDateFormat', 'lsTimeFormat', 'dateAdd',
        'dateDiff', 'datePart', 'daysInMonth', 'daysInYear', 'firstDayOfMonth',
        'fileRead', 'fileWrite', 'fileAppend', 'fileExists', 'fileDelete', 'fileCopy',
        'fileMove', 'directoryExists', 'directoryList', 'directoryCreate', 'directoryDelete',
        'listLen', 'listAppend', 'listPrepend', 'listGetAt', 'listSetAt', 'listDeleteAt',
        'listInsertAt', 'listFind', 'listFindNoCase', 'listContains', 'listContainsNoCase',
        'listFirst', 'listLast', 'listRest', 'listToArray', 'listSort', 'listChangeDelims',
        'int', 'round', 'ceiling', 'fix', 'abs', 'sgn', 'sqr', 'sqrt', 'exp', 'log',
        'log10', 'sin', 'cos', 'tan', 'asin', 'acos', 'atan', 'atan2', 'pi', 'rand', 'randRange',
        'randomize', 'numberFormat', 'dollarFormat', 'decimalFormat', 'lsNumberFormat',
        'max', 'min', 'pow', 'floor', 'inputBaseN', 'formatBaseN',
        'createObject', 'duplicate', 'structCopy', 'arrayClone', 'deserializeJSON',
        'serializeJSON', 'evaluate', 'invoke', 'getComponentMetadata', 'getFunctionList',
        'isDefined', 'parameterExists', 'iif', 'de', 'incrementValue',
        'decrementValue', 'setVariable', 'getVariable', 'writeOutput', 'writeDump',
        'createUUID', 'createGUID', 'sleep', 'getTickCount', 'getApplicationMetadata',
        'xmlParse', 'xmlNew', 'xmlElemNew', 'xmlSearch', 'xmlTransform', 'xmlFormat',
        'xmlValidate', 'xmlChildPos', 'xmlGetNodeType', 'isXML', 'isXMLAttribute',
        'hash', 'hmac', 'encrypt', 'decrypt', 'generateSecretKey', 'binaryDecode',
        'binaryEncode', 'toBase64', 'toBinary', 'charsetDecode', 'charsetEncode',
        'dump', 'abort', 'throw', 'rethrow', 'trace'
    ];

    // Core CFML keywords (working set)
    const CFML_KEYWORDS = [
        'function', 'return', 'if', 'else', 'elseif', 'for', 'while', 'do',
        'switch', 'case', 'default', 'break', 'continue', 'try', 'catch', 'finally',
        'throw', 'rethrow', 'abort', 'exit', 'param', 'component', 'interface',
        'extends', 'implements', 'import', 'include', 'property', 'remote',
        'public', 'private', 'package', 'static', 'final', 'abstract', 'required',
        'hint', 'output', 'displayname', 'access', 'returntype', 'var', 'local',
        'arguments', 'this', 'super', 'new', 'lock', 'transaction', 'thread',
        'pageencoding', 'restpath', 'produces', 'consumes', 'httpmethod'
    ];

    // CFML types
    const CFML_TYPES = [
        'string', 'numeric', 'boolean', 'array', 'struct', 'query', 'date',
        'uuid', 'binary', 'any', 'void', 'component', 'xml', 'regex', 'image'
    ];

    // CFML literals
    const CFML_LITERALS = [
        'true', 'false', 'yes', 'no', 'null', 'undefined'
    ];

    // CFML scopes
    const CFML_SCOPES = [
        'variables', 'this', 'super', 'arguments', 'application', 'session', 'request',
        'cgi', 'url', 'form', 'cookie', 'client', 'server', 'caller', 'cffile',
        'cfhttp', 'cfthread', 'attributes', 'thistag', 'cfcatch', 'cfloop',
        'local', 'static'
    ];

    const CFML_WORD_OPERATORS = [
        'eq', 'neq', 'gt', 'gte', 'ge', 'lt', 'lte', 'le',
        'contains', 'does\\s+not\\s+contain', 'is', 'is\\s+not',
        'and', 'or', 'xor', 'not', 'mod'
    ];

    const CFML_IDENTIFIER_CONTEXT_OPERATORS = [
        'eq', 'neq', 'gt', 'gte', 'ge', 'lt', 'lte', 'le',
        'contains', 'does', 'is', 'and', 'or', 'xor', 'not', 'mod'
    ];

    const TEMPLATE_VARIABLE_MODE = {
        className: 'template-variable',
        begin: '#',
        end: '#',
        relevance: 8
    };

    const BUILT_IN_FUNCTION_MODE = {
        className: 'built_in',
        begin: '\\b(?:' + CFML_BUILT_INS.join('|') + ')(?=\\s*\\()',
        relevance: 25
    };

    const METHOD_MODE = {
        className: 'method',
        begin: '\\b[a-zA-Z_][a-zA-Z0-9_]*(?=\\s*\\()',
        relevance: 20
    };

    const KEYWORD_MODE = {
        className: 'keyword',
        begin: '\\b(?:' + CFML_KEYWORDS.join('|') + ')\\b',
        relevance: 15
    };

    const TYPE_MODE = {
        className: 'type',
        begin: '\\b(?:' + CFML_TYPES.join('|') + ')\\b',
        relevance: 12
    };

    const LITERAL_MODE = {
        className: 'literal',
        begin: '\\b(?:' + CFML_LITERALS.join('|') + ')\\b',
        relevance: 12
    };

    const WORD_OPERATOR_MODE = {
        className: 'operator',
        begin: '\\b(?:' + CFML_WORD_OPERATORS.join('|') + ')\\b',
        relevance: 10
    };

    const SCOPED_VARIABLE_MODE = {
        className: 'variable',
        begin: '\\b(?:' + CFML_SCOPES.join('|') + ')\\.[a-zA-Z_][a-zA-Z0-9_]*(?:\\.[a-zA-Z_][a-zA-Z0-9_]*)*\\b',
        relevance: 8
    };

    const DOUBLE_QUOTED_STRING_MODE = {
        className: 'string',
        begin: '"',
        end: '"',
        contains: [
            hljs.BACKSLASH_ESCAPE,
            TEMPLATE_VARIABLE_MODE
        ]
    };

    const SINGLE_QUOTED_STRING_MODE = {
        className: 'string',
        begin: "'",
        end: "'",
        contains: [
            hljs.BACKSLASH_ESCAPE,
            TEMPLATE_VARIABLE_MODE
        ]
    };

    const TAG_ATTRIBUTE_MODE = {
        className: 'attr',
        begin: '\\b[a-zA-Z_:][-a-zA-Z0-9_:.]*(?=\\s*=)',
        relevance: 5
    };

    const GENERAL_VARIABLE_PATTERN =
        '\\b(?!(?:' + CFML_KEYWORDS.concat(CFML_TYPES, CFML_LITERALS).join('|') + ')\\b)' +
        '[a-zA-Z_][a-zA-Z0-9_]*\\b(?=\\s*(?:[=)\\]}]|\\b(?:' + CFML_IDENTIFIER_CONTEXT_OPERATORS.join('|') + ')\\b|[-+*/%&|!]))';

    const SYMBOL_OPERATOR_MODE = {
        className: 'operator',
        begin: '[-+*/%=&|!]+'
    };

    const MARKUP_TAG_MODE = {
        className: 'tag',
        begin: '</?[a-zA-Z][a-zA-Z0-9:_-]*',
        end: '/?>',
        relevance: 15,
        contains: [
            TAG_ATTRIBUTE_MODE,
            DOUBLE_QUOTED_STRING_MODE,
            SINGLE_QUOTED_STRING_MODE,
            TEMPLATE_VARIABLE_MODE,
            BUILT_IN_FUNCTION_MODE,
            METHOD_MODE,
            KEYWORD_MODE,
            TYPE_MODE,
            LITERAL_MODE,
            SCOPED_VARIABLE_MODE,
            WORD_OPERATOR_MODE,
            hljs.NUMBER_MODE,
            SYMBOL_OPERATOR_MODE,
            {
                className: 'variable',
                begin: GENERAL_VARIABLE_PATTERN,
                relevance: 0
            }
        ]
    };

    const GENERAL_VARIABLE_MODE = {
        className: 'variable',
        begin: GENERAL_VARIABLE_PATTERN,
        relevance: 0
    };

    return {
        name: 'cfml',
        aliases: ['cfml', 'coldfusion', 'cfc', 'cfm', 'cf'],
        case_insensitive: true,
        contains: [
            // CFML Comments
            hljs.COMMENT('<!---', '--->', {
                relevance: 10
            }),
            hljs.C_LINE_COMMENT_MODE,
            hljs.C_BLOCK_COMMENT_MODE,

            // Raw CFML interpolation in tag output and legacy template text
            TEMPLATE_VARIABLE_MODE,

            // Tag-based CFML and mixed legacy markup
            MARKUP_TAG_MODE,

            // Built-in function calls (MUST come first to override general function calls)
            BUILT_IN_FUNCTION_MODE,

            // General function calls (using custom 'method' class)
            METHOD_MODE,

            // Keywords, types, literals, and word operators
            KEYWORD_MODE,
            TYPE_MODE,
            LITERAL_MODE,
            WORD_OPERATOR_MODE,

            // Function definitions
            {
                className: 'function',
                beginKeywords: 'function',
                end: '\\{|\\(',
                excludeEnd: true,
                relevance: 10,
                contains: [
                    {
                        className: 'method',
                        begin: /[a-zA-Z_][a-zA-Z0-9_]*/,
                        relevance: 10
                    }
                ]
            },

            // Scoped variables
            SCOPED_VARIABLE_MODE,

            // Strings with interpolation support
            DOUBLE_QUOTED_STRING_MODE,
            SINGLE_QUOTED_STRING_MODE,

            // Numbers
            hljs.NUMBER_MODE,

            // Component and interface definitions
            {
                className: 'class',
                beginKeywords: 'component interface',
                end: '{',
                excludeEnd: true,
                relevance: 10,
                contains: [
                    {
                        className: 'keyword',
                        begin: /\b(?:extends|implements)\b/,
                        relevance: 10
                    },
                    {
                        className: 'title',
                        begin: /[a-zA-Z_][a-zA-Z0-9_.]*/,
                        relevance: 8
                    }
                ]
            },

            // General variables (lowest priority, with proper exclusions)
            GENERAL_VARIABLE_MODE
        ]
    };
}

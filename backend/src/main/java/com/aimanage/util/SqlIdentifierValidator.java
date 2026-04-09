package com.aimanage.util;

import org.springframework.stereotype.Component;

import java.util.regex.Pattern;

@Component
public class SqlIdentifierValidator {

    private static final Pattern IDENTIFIER_PATTERN = Pattern.compile("^[a-zA-Z0-9_]+$");

    public String validateTableName(String tableName) {
        return validateIdentifier(tableName, "table name");
    }

    public String validateColumnName(String columnName) {
        return validateIdentifier(columnName, "column name");
    }

    public String quote(String identifier) {
        return "`" + validateIdentifier(identifier, "SQL identifier") + "`";
    }

    private String validateIdentifier(String identifier, String label) {
        if (identifier == null || identifier.isBlank() || !IDENTIFIER_PATTERN.matcher(identifier).matches()) {
            throw new IllegalArgumentException("Invalid " + label + ": " + identifier);
        }
        return identifier;
    }
}

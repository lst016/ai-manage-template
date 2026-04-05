package com.aimanage.dto;

import java.util.List;

public class ForeignKeyInfoDTO {
    private String tableName;
    private List<ForeignKeyRelation> relations;

    public String getTableName() { return tableName; }
    public void setTableName(String tableName) { this.tableName = tableName; }
    public List<ForeignKeyRelation> getRelations() { return relations; }
    public void setRelations(List<ForeignKeyRelation> relations) { this.relations = relations; }

    public static class ForeignKeyRelation {
        private String targetTable;      // 关联表名
        private String foreignKey;      // 本表外键字段
        private String targetKey;       // 关联表主键
        private String relationType;     // many-to-one, one-to-many
        private String description;     // 描述

        public String getTargetTable() { return targetTable; }
        public void setTargetTable(String targetTable) { this.targetTable = targetTable; }
        public String getForeignKey() { return foreignKey; }
        public void setForeignKey(String foreignKey) { this.foreignKey = foreignKey; }
        public String getTargetKey() { return targetKey; }
        public void setTargetKey(String targetKey) { this.targetKey = targetKey; }
        public String getRelationType() { return relationType; }
        public void setRelationType(String relationType) { this.relationType = relationType; }
        public String getDescription() { return description; }
        public void setDescription(String description) { this.description = description; }
    }
}

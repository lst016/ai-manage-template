package com.aimanage.config;

import java.util.List;
import java.util.Map;

public class AiPromptTemplate {
    private String id;
    private String name;
    private String category;
    private String description;
    private String systemPrompt;
    private Map<String, String> userTemplates;
    private List<Example> examples;
    
    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public String getCategory() { return category; }
    public void setCategory(String category) { this.category = category; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
    public String getSystemPrompt() { return systemPrompt; }
    public void setSystemPrompt(String systemPrompt) { this.systemPrompt = systemPrompt; }
    public Map<String, String> getUserTemplates() { return userTemplates; }
    public void setUserTemplates(Map<String, String> userTemplates) { this.userTemplates = userTemplates; }
    public List<Example> getExamples() { return examples; }
    public void setExamples(List<Example> examples) { this.examples = examples; }
    
    public static class Example {
        private String input;
        private String expectedOutput;
        
        public String getInput() { return input; }
        public void setInput(String input) { this.input = input; }
        public String getExpectedOutput() { return expectedOutput; }
        public void setExpectedOutput(String expectedOutput) { this.expectedOutput = expectedOutput; }
    }
}

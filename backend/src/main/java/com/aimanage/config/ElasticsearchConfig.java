package com.aimanage.config;

import co.elastic.clients.elasticsearch.ElasticsearchClient;
import co.elastic.clients.json.jackson.JacksonJsonpMapper;
import co.elastic.clients.transport.ElasticsearchTransport;
import co.elastic.clients.transport.rest_client.RestClientTransport;
import org.apache.http.HttpHost;
import org.elasticsearch.client.RestClient;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class ElasticsearchConfig {
    
    private static final Logger log = LoggerFactory.getLogger(ElasticsearchConfig.class);
    
    @Value("${elasticsearch.host:localhost}")
    private String host;
    
    @Value("${elasticsearch.port:9200}")
    private int port;
    
    @Value("${elasticsearch.enabled:false}")
    private boolean enabled;
    
    @Bean
    public RestClient elasticsearchRestClient() {
        if (!enabled) {
            log.info("Elasticsearch is disabled (elasticsearch.enabled=false), using mock mode");
            return null;
        }
        try {
            return RestClient.builder(
                new HttpHost(host, port, "http")
            ).build();
        } catch (Exception e) {
            log.warn("Failed to create Elasticsearch RestClient: {}. Using mock mode.", e.getMessage());
            return null;
        }
    }
    
    @Bean
    public ElasticsearchClient elasticsearchClient(@Autowired(required = false) RestClient restClient) {
        if (restClient == null) {
            log.info("Elasticsearch client not available, search will use mock data");
            return null;
        }
        try {
            ElasticsearchTransport transport = new RestClientTransport(
                restClient, new JacksonJsonpMapper()
            );
            return new ElasticsearchClient(transport);
        } catch (Exception e) {
            log.warn("Failed to create ElasticsearchClient: {}. Using mock mode.", e.getMessage());
            return null;
        }
    }
}

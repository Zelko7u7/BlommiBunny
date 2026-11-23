package com.bloomibunny.config;

import org.junit.jupiter.api.Test;
import org.springframework.core.env.MapPropertySource;
import org.springframework.core.env.MutablePropertySources;
import org.springframework.core.env.PropertiesPropertySource;
import org.springframework.core.env.PropertySourcesPropertyResolver;
import java.util.Map;
import java.util.Properties;
import static org.junit.jupiter.api.Assertions.*;

class ProductionConfigurationTest {
    private PropertySourcesPropertyResolver resolver(Map<String, Object> variables) throws Exception {
        var properties = new Properties();
        try (var stream = getClass().getResourceAsStream("/application-production.properties")) {
            assertNotNull(stream);
            properties.load(stream);
        }
        var sources = new MutablePropertySources();
        sources.addLast(new MapPropertySource("hosting", variables));
        sources.addLast(new PropertiesPropertySource("production", properties));
        return new PropertySourcesPropertyResolver(sources);
    }

    @Test void herokuJdbcVariablesWorkWithoutLocalDatabaseVariables() throws Exception {
        var config = resolver(Map.of("JDBC_DATABASE_URL", "jdbc:postgresql://example.invalid/store",
                "JDBC_DATABASE_USERNAME", "hosted-user", "JDBC_DATABASE_PASSWORD", "fixture-only", "PORT", "12345"));
        assertEquals("jdbc:postgresql://example.invalid/store", config.getRequiredProperty("spring.datasource.url"));
        assertEquals("hosted-user", config.getRequiredProperty("spring.datasource.username"));
        assertEquals("fixture-only", config.getRequiredProperty("spring.datasource.password"));
        assertEquals("12345", config.getRequiredProperty("server.port"));
    }

    @Test void explicitJdbcConfigurationAlsoWorksOutsideHeroku() throws Exception {
        var config = resolver(Map.of("DB_URL", "jdbc:postgresql://example.invalid/store",
                "DB_USERNAME", "external-user", "DB_PASSWORD", "fixture-only"));
        assertEquals("jdbc:postgresql://example.invalid/store", config.getRequiredProperty("spring.datasource.url"));
        assertEquals("external-user", config.getRequiredProperty("spring.datasource.username"));
        assertEquals("fixture-only", config.getRequiredProperty("spring.datasource.password"));
    }

    @Test void productionDoesNotInventMissingCredentialsOrOrigin() throws Exception {
        var config = resolver(Map.of());
        for (var key : new String[]{"spring.datasource.url", "spring.datasource.username", "spring.datasource.password",
                "jwt.secret", "app.cors.allowed-origin", "app.bootstrap.admin-username", "app.bootstrap.admin-password",
                "cloudinary.cloud-name", "cloudinary.api-key", "cloudinary.api-secret"}) {
            assertThrows(IllegalArgumentException.class, () -> config.getRequiredProperty(key), key);
        }
    }
}

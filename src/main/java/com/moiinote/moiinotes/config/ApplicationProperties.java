package com.moiinote.moiinotes.config;

import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.context.annotation.Configuration;

@Configuration
@ConfigurationProperties(prefix = "app.security.jwt")
public class ApplicationProperties {
    private String secertKey;
    private int expirationMs;

    public void setSecertKey(String secertKey) {
        this.secertKey = secertKey;
    }

    public String getSecertKey() {
        return secertKey;
    }

    public int getExpirationMs() {
        return expirationMs;
    }

    public void setExpirationKey(int expirationMs) {
        this.expirationMs = expirationMs;
    }

}

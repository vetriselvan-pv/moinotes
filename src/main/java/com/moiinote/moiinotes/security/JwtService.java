package com.moiinote.moiinotes.security;

import java.nio.charset.StandardCharsets;
import java.util.Date;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.moiinote.moiinotes.config.ApplicationProperties;

import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;

@Service
public class JwtService {

    @Autowired
    private ApplicationProperties appProperties;

    public String getUsername(String token) {
        String username = Jwts.parser()
                .verifyWith(Keys.hmacShaKeyFor(appProperties.getSecertKey().getBytes(StandardCharsets.UTF_8)))
                .build()
                .parseSignedClaims(token).getPayload().getSubject();

        return username;
    }

    public String generateToken(String username) {
        String token = Jwts.builder().subject(username).issuedAt(new Date())
                .expiration(new Date(System.currentTimeMillis() + 86400000))
                .signWith(Keys.hmacShaKeyFor(appProperties.getSecertKey().getBytes(StandardCharsets.UTF_8))).compact();
        return token;
    }

    // public boolean validateToken(String token){
    //     return 
    // }
}

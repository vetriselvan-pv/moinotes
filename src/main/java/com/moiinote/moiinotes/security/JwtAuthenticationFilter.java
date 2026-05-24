package com.moiinote.moiinotes.security;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Collections;
import java.util.LinkedHashMap;
import java.util.Map;

import javax.print.attribute.standard.Media;

import org.apache.tomcat.util.http.parser.MediaType;
import org.springframework.http.HttpStatus;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.web.authentication.WebAuthenticationDetailsSource;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import tools.jackson.databind.ObjectMapper;

@Component
public class JwtAuthenticationFilter extends OncePerRequestFilter {
    private final String SECRET_KEY = "YourSuperSecretKeyForJWTGenerationThatIsLongEnough";

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain filterChain)
            throws ServletException, IOException {

        String authHeader = request.getHeader("Authorization");
        if (authHeader == null || !authHeader.startsWith("Bearer ")) {
            if (!isAllowedRoute(request)) {
                handleExecption(response, new Exception("Un Auth Access"));
                return;
            } else {
                filterChain.doFilter(request, response);
                return;
            }
        }
        if (authHeader != null && authHeader.startsWith("Bearer ")) {
            String token = authHeader.substring(7);
            try {
                String username = Jwts.parser()
                        .verifyWith(Keys.hmacShaKeyFor(SECRET_KEY.getBytes(StandardCharsets.UTF_8))).build()
                        .parseSignedClaims(token).getPayload().getSubject();
                if (username != null && SecurityContextHolder.getContext().getAuthentication() == null) {
                    UsernamePasswordAuthenticationToken authentication = new UsernamePasswordAuthenticationToken(
                            username, null, Collections.emptyList());
                    authentication.setDetails(new WebAuthenticationDetailsSource().buildDetails(request));
                    SecurityContextHolder.getContext().setAuthentication(authentication);
                }
            } catch (Exception e) {
                handleExecption(response, e);
                return;
            }
            filterChain.doFilter(request, response);
        }
    }

    public void handleExecption(HttpServletResponse response, Exception e) throws IOException {
        response.setStatus(HttpStatus.FORBIDDEN.value());
        response.setContentType(org.springframework.http.MediaType.APPLICATION_JSON_VALUE);

        Map<String, Object> body = new LinkedHashMap<>();
        body.put("timestamp", LocalDateTime.now());
        body.put("error", "Forbidden");
        body.put("message", "403 Unauth access");
        body.put("status", HttpStatus.FORBIDDEN.value());

        ObjectMapper objectMapper = new ObjectMapper();
        response.getWriter().write(objectMapper.writeValueAsString(body));

    }

    public boolean isAllowedRoute(HttpServletRequest request) {
        String path = request.getRequestURI();
        ArrayList<String> allowedRoutes = new ArrayList<String>();
        allowedRoutes.add("/api/auth");
        // allowedRoutes.add("/");

        boolean isAllowed = allowedRoutes.stream().anyMatch((route) -> path.startsWith(route));
        return isAllowed;
    }
}
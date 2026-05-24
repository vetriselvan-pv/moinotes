package com.moiinote.moiinotes.controller;

import java.nio.charset.StandardCharsets;
import java.util.Date;
import java.util.Map;

import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.moiinote.moiinotes.model.Users;
import com.moiinote.moiinotes.repository.UsersRepository;

import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;

import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;

@RestController
@RequestMapping("/api/auth")
public class UsersController {

    private final AuthenticationManager authenticationManager;
    private final UsersRepository usersRepository;
    private final org.springframework.security.crypto.password.PasswordEncoder passwordEncoder;
    private final String SECRET_KEY = "YourSuperSecretKeyForJWTGenerationThatIsLongEnough";

    public UsersController(AuthenticationManager authenticationManager, UsersRepository usersRepository,
            org.springframework.security.crypto.password.PasswordEncoder passwordEncoder) {
        this.authenticationManager = authenticationManager;
        this.usersRepository = usersRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @PostMapping("/register")
    public Map<String, String> register(@RequestBody Map<String, String> request) {

        String username = request.get("username");
        String plainPassword = request.get("password");

        Users user = new Users(username, passwordEncoder.encode(plainPassword));
        usersRepository.save(user);

        return Map.of("message", "User registered successfully inside manual PostgreSQL table!");
    
    }

    @PostMapping("/login")
    public Map<String, String> login(@RequestBody Map<String, String> request) {
        String username  = request.get("username");
        String password  = request.get("password");

            authenticationManager.authenticate(new UsernamePasswordAuthenticationToken(username, password));

        String token = Jwts.builder().subject(username).issuedAt(new Date())
                .expiration(new Date(System.currentTimeMillis() + 86400000))
                .signWith(Keys.hmacShaKeyFor(SECRET_KEY.getBytes(StandardCharsets.UTF_8))).compact();

        return Map.of("token", token);
    }
    

}

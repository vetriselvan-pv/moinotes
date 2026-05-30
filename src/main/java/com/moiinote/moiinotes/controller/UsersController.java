package com.moiinote.moiinotes.controller;

import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController; 
import com.moiinote.moiinotes.dto.request.RegisterRequestDTO;
import com.moiinote.moiinotes.dto.response.RegisterResponseDTO; 
import com.moiinote.moiinotes.security.JwtService;
import com.moiinote.moiinotes.services.UsersService;

import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;

@RestController
@RequestMapping("/api/auth")
public class UsersController {

    private final AuthenticationManager authenticationManager;
    private final JwtService jwtService;
    private final UsersService usersService;

    public UsersController(AuthenticationManager authenticationManager, JwtService jwtService, UsersService usersService) {
        this.authenticationManager = authenticationManager;
        this.jwtService = jwtService;
        this.usersService = usersService;
    }

    @PostMapping("/register")
    public ResponseEntity<RegisterResponseDTO> register(@RequestBody RegisterRequestDTO request) {
        RegisterResponseDTO user = usersService.create(request);
        return new ResponseEntity<RegisterResponseDTO>(user, HttpStatus.CREATED);
    }

    @PostMapping("/login")
    public Map<String, String> login(@RequestBody Map<String, String> request) {
        String username = request.get("username");
        String password = request.get("password");
        authenticationManager.authenticate(new UsernamePasswordAuthenticationToken(username, password));
        String token = jwtService.generateToken(username);

        return Map.of("token", token);
    }

}

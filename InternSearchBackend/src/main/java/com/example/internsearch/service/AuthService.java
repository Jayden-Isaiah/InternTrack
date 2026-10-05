package com.example.internsearch.service;

import com.example.internsearch.dto.AuthResponse;
import com.example.internsearch.dto.LoginRequest;
import com.example.internsearch.dto.RefreshRequest;
import com.example.internsearch.dto.RegisterRequest;
import com.example.internsearch.exception.DuplicateResourceException;
import com.example.internsearch.model.Role;
import com.example.internsearch.model.User;
import com.example.internsearch.repository.UserRepository;
import com.example.internsearch.security.JwtService;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final AuthenticationManager authenticationManager;

    public AuthService(UserRepository userRepository, PasswordEncoder passwordEncoder,
                        JwtService jwtService, AuthenticationManager authenticationManager) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
        this.authenticationManager = authenticationManager;
    }

    public AuthResponse register(RegisterRequest request) {
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new DuplicateResourceException("Un compte existe déjà avec cet email");
        }

        User user = new User(
                request.getEmail(),
                passwordEncoder.encode(request.getPassword()), // jamais de mot de passe en clair en DB
                request.getFullName(),
                Role.USER
        );
        userRepository.save(user);

        return buildAuthResponse(user);
    }

    public AuthResponse login(LoginRequest request) {
        // Délègue à Spring Security : lève BadCredentialsException si invalide
        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.getEmail(), request.getPassword())
        );

        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new IllegalStateException("Utilisateur introuvable après authentification"));

        return buildAuthResponse(user);
    }

    /**
     * Échange un refresh token valide contre une nouvelle paire de tokens.
     * Rotation du refresh token à chaque appel : limite la fenêtre d'exploitation
     * si un refresh token venait à fuiter.
     */
    public AuthResponse refresh(RefreshRequest request) {
        String token = request.getRefreshToken();

        if (!jwtService.isRefreshToken(token)) {
            throw new BadCredentialsException("Token de rafraîchissement invalide");
        }

        String username = jwtService.extractUsername(token);
        User user = userRepository.findByEmail(username)
                .orElseThrow(() -> new BadCredentialsException("Token de rafraîchissement invalide"));

        if (!jwtService.isTokenValid(token, user)) {
            throw new BadCredentialsException("Token de rafraîchissement invalide ou expiré");
        }

        return buildAuthResponse(user);
    }

    private AuthResponse buildAuthResponse(User user) {
        String accessToken = jwtService.generateToken(user);
        String refreshToken = jwtService.generateRefreshToken(user);
        return new AuthResponse(accessToken, refreshToken, user.getEmail(), user.getFullName());
    }
}

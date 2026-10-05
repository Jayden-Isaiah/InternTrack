package com.example.internsearch.dto;

public class AuthResponse {

    private final String accessToken;
    private final String refreshToken;
    private final String email;
    private final String fullName;

    public AuthResponse(String accessToken, String refreshToken, String email, String fullName) {
        this.accessToken = accessToken;
        this.refreshToken = refreshToken;
        this.email = email;
        this.fullName = fullName;
    }

    public String getAccessToken() { return accessToken; }
    public String getRefreshToken() { return refreshToken; }
    public String getEmail() { return email; }
    public String getFullName() { return fullName; }
}

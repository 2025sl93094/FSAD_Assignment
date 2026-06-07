package com.asquare.statiox.service;

import com.asquare.statiox.dto.request.ChangePasswordRequest;
import com.asquare.statiox.dto.request.LoginRequest;
import com.asquare.statiox.dto.request.RegisterRequest;
import com.asquare.statiox.dto.response.AuthResponse;
import com.asquare.statiox.dto.response.UserProfileResponse;

public interface AuthService {
    AuthResponse register(RegisterRequest request);
    AuthResponse login(LoginRequest request);
    void changePassword(String email, ChangePasswordRequest request);
    UserProfileResponse getProfile(String email);
}

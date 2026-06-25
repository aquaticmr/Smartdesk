package com.example.smartdesk.demo.security;

import com.example.smartdesk.demo.model.User;
import com.example.smartdesk.demo.repository.UserRepository;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.security.oauth2.core.user.DefaultOAuth2User;
import org.springframework.security.web.authentication.SimpleUrlAuthenticationSuccessHandler;
import org.springframework.stereotype.Component;
import java.io.IOException;

@Component @RequiredArgsConstructor
public class OAuth2SuccessHandler extends SimpleUrlAuthenticationSuccessHandler {
    private final UserRepository userRepository;
    private final JwtUtils jwtUtils;

    @Override
    public void onAuthenticationSuccess(HttpServletRequest request, HttpServletResponse response, Authentication auth) throws IOException {
        DefaultOAuth2User oUser = (DefaultOAuth2User) auth.getPrincipal();
        String email = oUser.getAttribute("email");

        User user = userRepository.findByEmail(email).orElseGet(() -> {
            User newUser = new User();
            newUser.setEmail(email);
            newUser.setFullName(oUser.getAttribute("name"));
            newUser.setProvider("GOOGLE");
            return userRepository.save(newUser);
        });

        String token = jwtUtils.generateToken(user.getEmail());
        getRedirectStrategy().sendRedirect(request, response, "http://localhost:3000/oauth-callback?token=" + token);
    }
}
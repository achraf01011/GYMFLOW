package com.gymflow.backend.config;

import com.gymflow.backend.security.JwtAuthenticationFilter;
import com.gymflow.backend.security.RestAccessDeniedHandler;
import com.gymflow.backend.security.RestAuthenticationEntryPoint;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import java.util.Arrays;
import java.util.List;

@Configuration
@EnableWebSecurity
public class SecurityConfig {

    private final JwtAuthenticationFilter jwtAuthenticationFilter;
    private final RestAuthenticationEntryPoint authenticationEntryPoint;
    private final RestAccessDeniedHandler accessDeniedHandler;

    @Value("${gymflow.security.cors.allowed-origins:http://localhost:8000,http://127.0.0.1:8000,http://localhost:5173}")
    private String allowedOrigins;

    public SecurityConfig(JwtAuthenticationFilter jwtAuthenticationFilter,
                          RestAuthenticationEntryPoint authenticationEntryPoint,
                          RestAccessDeniedHandler accessDeniedHandler) {
        this.jwtAuthenticationFilter = jwtAuthenticationFilter;
        this.authenticationEntryPoint = authenticationEntryPoint;
        this.accessDeniedHandler = accessDeniedHandler;
    }

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        http
                .cors(cors -> {
                    cors.configurationSource(corsConfigurationSource());
                })
                .csrf(csrf -> csrf.disable())
                .sessionManagement(session ->
                        session.sessionCreationPolicy(org.springframework.security.config.http.SessionCreationPolicy.STATELESS)
                )
                .exceptionHandling(exception ->
                        exception.authenticationEntryPoint(authenticationEntryPoint)
                                .accessDeniedHandler(accessDeniedHandler)
                )
                .authorizeHttpRequests(auth -> auth
                        .requestMatchers("/actuator/health").permitAll()
                        .requestMatchers("/api/auth/login", "/api/auth/register").permitAll()
                        .requestMatchers(HttpMethod.POST, "/api/members").hasRole("ADMIN")
                        .requestMatchers(HttpMethod.PATCH, "/api/members/**").hasRole("ADMIN")
                        .requestMatchers(HttpMethod.POST, "/api/members/{id}/link-account").hasRole("ADMIN")
                        .requestMatchers(HttpMethod.GET, "/api/members", "/api/members/**").hasAnyRole("ADMIN", "COACH")

                        .requestMatchers(HttpMethod.GET, "/api/v1/classes").hasAnyRole("ADMIN", "COACH", "ADHERENT")
                        .requestMatchers(HttpMethod.POST, "/api/v1/classes", "/api/v1/classes/**").hasAnyRole("ADMIN", "COACH")
                        .requestMatchers(HttpMethod.PUT, "/api/v1/classes/**").hasAnyRole("ADMIN", "COACH")
                        .requestMatchers(HttpMethod.DELETE, "/api/v1/classes/**").hasAnyRole("ADMIN", "COACH")

                        .requestMatchers(HttpMethod.GET, "/api/v1/sessions/management-options").hasAnyRole("ADMIN", "COACH")
                        .requestMatchers(HttpMethod.GET, "/api/v1/sessions", "/api/v1/sessions/**", "/api/v1/bookings").hasAnyRole("ADMIN", "COACH", "ADHERENT")
                        .requestMatchers(HttpMethod.POST, "/api/v1/sessions/{sessionId}/bookings").hasRole("ADHERENT")
                        .requestMatchers(HttpMethod.POST, "/api/v1/sessions/**").hasAnyRole("ADMIN", "COACH")
                        .requestMatchers(HttpMethod.PUT, "/api/v1/sessions/**").hasAnyRole("ADMIN", "COACH")
                        .requestMatchers(HttpMethod.DELETE, "/api/v1/sessions/**").hasAnyRole("ADMIN", "COACH")

                        .requestMatchers(HttpMethod.DELETE, "/api/v1/bookings/**")
                        .hasAnyRole("ADMIN", "COACH", "ADHERENT")

                        .requestMatchers(HttpMethod.GET, "/api/v1/me/subscription")
                        .hasRole("ADHERENT")

                        .requestMatchers(HttpMethod.GET, "/api/v1/plans")
                        .hasAnyRole("ADMIN", "COACH", "ADHERENT")

                        .requestMatchers(HttpMethod.GET, "/api/v1/me", "/api/v1/me/**")
                        .authenticated()

                        .requestMatchers(HttpMethod.GET, "/api/v1/progress", "/api/v1/progress/**")
                        .authenticated()

                        .requestMatchers(HttpMethod.POST, "/api/v1/progress")
                        .authenticated()

                        .requestMatchers(HttpMethod.GET, "/api/v1/members/*/subscriptions")
                        .hasRole("ADMIN")

                        .requestMatchers(HttpMethod.POST, "/api/v1/members/*/subscriptions")
                        .hasRole("ADMIN")

                        .requestMatchers(HttpMethod.GET, "/api/v1/payments")
                        .hasRole("ADMIN")

                        .requestMatchers(HttpMethod.POST, "/api/v1/payments")
                        .hasRole("ADMIN")

                        .requestMatchers(HttpMethod.GET, "/api/suivi")
                        .hasAnyRole("COACH", "ADHERENT")

                        .requestMatchers(HttpMethod.POST, "/api/suivi")
                        .hasAnyRole("COACH", "ADHERENT")

                        .anyRequest().authenticated()
                )
                .addFilterBefore(
                        jwtAuthenticationFilter,
                        UsernamePasswordAuthenticationFilter.class
                );
        return http.build();
    }

    @Bean
    public CorsConfigurationSource corsConfigurationSource() {
        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        CorsConfiguration config = new CorsConfiguration();
        config.setAllowedOrigins(Arrays.stream(allowedOrigins.split(","))
                .map(String::trim)
                .filter(origin -> !origin.isEmpty())
                .toList());
        config.setAllowedMethods(List.of("GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"));
        config.setAllowedHeaders(List.of("Authorization", "Content-Type"));
        config.setAllowCredentials(true);
        source.registerCorsConfiguration("/**", config);
        return source;
    }
}

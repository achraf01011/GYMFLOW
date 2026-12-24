package com.gymflow.backend.config;

import com.gymflow.backend.security.JwtAuthenticationFilter;
import com.gymflow.backend.security.RestAuthenticationEntryPoint;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.http.MediaType;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import jakarta.servlet.http.HttpServletResponse;
import java.util.List;

@Configuration
@EnableWebSecurity
public class SecurityConfig {

    private final JwtAuthenticationFilter jwtAuthenticationFilter;
    private final RestAuthenticationEntryPoint authenticationEntryPoint;

    public SecurityConfig(
            JwtAuthenticationFilter jwtAuthenticationFilter,
            RestAuthenticationEntryPoint authenticationEntryPoint) {
        this.jwtAuthenticationFilter = jwtAuthenticationFilter;
        this.authenticationEntryPoint = authenticationEntryPoint;
    }

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    @Bean
    public CorsConfigurationSource corsConfigurationSource() {
        CorsConfiguration configuration = new CorsConfiguration();

        configuration.setAllowedOrigins(List.of("http://localhost:8000"));

        configuration.setAllowedMethods(
                List.of("GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS")
        );

        configuration.setAllowedHeaders(
                List.of("Authorization", "Content-Type")
        );

        configuration.setAllowCredentials(false);

        UrlBasedCorsConfigurationSource source =
                new UrlBasedCorsConfigurationSource();

        source.registerCorsConfiguration("/**", configuration);

        return source;
    }

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http)
            throws Exception {

        http
                .cors(cors -> cors.configurationSource(corsConfigurationSource()))
                .csrf(csrf -> csrf.disable())
                .sessionManagement(session ->
                        session.sessionCreationPolicy(SessionCreationPolicy.STATELESS)
                )
                .exceptionHandling(exception ->
                        exception.authenticationEntryPoint(authenticationEntryPoint)
                                .accessDeniedHandler((request, response, accessDeniedException) -> {
                                    response.setStatus(HttpServletResponse.SC_FORBIDDEN);
                                    response.setContentType(MediaType.APPLICATION_JSON_VALUE);
                                    response.getWriter().write(
                                            "{\"code\":\"FORBIDDEN\",\"message\":\"You do not have permission to access this resource.\",\"details\":[]}");
                                })
                )
                .authorizeHttpRequests(auth -> auth
                        .requestMatchers(
                                "/api/auth/login",
                                "/api/auth/register"
                        ).permitAll()

                        .requestMatchers(HttpMethod.POST, "/api/members")
                        .hasRole("ADMIN")

                        .requestMatchers(HttpMethod.PATCH, "/api/members/**")
                        .hasRole("ADMIN")

                        .requestMatchers(
                                HttpMethod.GET,
                                "/api/members",
                                "/api/members/**"
                        ).hasAnyRole("ADMIN", "COACH")

                        .requestMatchers(HttpMethod.GET, "/api/v1/classes")
                        .hasAnyRole("ADMIN", "COACH", "ADHERENT")

                        .requestMatchers(
                                HttpMethod.POST, "/api/v1/classes", "/api/v1/classes/**")
                        .hasAnyRole("ADMIN", "COACH")

                        .requestMatchers(
                                HttpMethod.PUT, "/api/v1/classes/**")
                        .hasAnyRole("ADMIN", "COACH")

                        .requestMatchers(
                                HttpMethod.DELETE, "/api/v1/classes/**")
                        .hasAnyRole("ADMIN", "COACH")

                        .requestMatchers(
                                HttpMethod.GET, "/api/v1/sessions", "/api/v1/sessions/**",
                                "/api/v1/bookings")
                        .hasAnyRole("ADMIN", "COACH", "ADHERENT")

                        .requestMatchers(HttpMethod.POST, "/api/v1/sessions/*/bookings")
                        .hasRole("ADHERENT")

                        .requestMatchers(HttpMethod.DELETE, "/api/v1/bookings/**")
                        .hasAnyRole("ADMIN", "COACH", "ADHERENT")

                        .anyRequest().authenticated()
                )
                .addFilterBefore(
                        jwtAuthenticationFilter,
                        UsernamePasswordAuthenticationFilter.class
                );

        return http.build();
    }
}
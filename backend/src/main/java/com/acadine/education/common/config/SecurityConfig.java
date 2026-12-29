package com.acadine.education.common.config;

import com.acadine.education.auth.CustomUserDetailsService;
import com.acadine.education.auth.JwtAuthenticationFilter;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.dao.DaoAuthenticationProvider;
import org.springframework.security.config.annotation.authentication.configuration.AuthenticationConfiguration;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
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
@EnableMethodSecurity
@RequiredArgsConstructor
public class SecurityConfig {

    private final JwtAuthenticationFilter jwtAuthenticationFilter;
    private final CustomUserDetailsService userDetailsService;

    @Value("${app.cors.allowed-origins}")
    private String allowedOrigins;

    @Value("${app.cors.allowed-origin-patterns:}")
    private String allowedOriginPatterns;

    @Bean
    public DaoAuthenticationProvider authenticationProvider(PasswordEncoder passwordEncoder) {
        DaoAuthenticationProvider provider = new DaoAuthenticationProvider();
        provider.setUserDetailsService(userDetailsService);
        provider.setPasswordEncoder(passwordEncoder);
        return provider;
    }

    @Bean
    public SecurityFilterChain securityFilterChain(
            HttpSecurity http,
            DaoAuthenticationProvider authenticationProvider) throws Exception {
        http
            .csrf(AbstractHttpConfigurer::disable)
            .cors(cors -> cors.configurationSource(corsConfigurationSource()))
            .sessionManagement(session ->
                session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
            .authorizeHttpRequests(auth -> auth
                .requestMatchers("/api/v1/auth/**").permitAll()
                .requestMatchers("/h2-console/**").permitAll()
                .requestMatchers(HttpMethod.GET, "/actuator/health").permitAll()
                .requestMatchers(HttpMethod.GET, "/api/v1/public/reports/**").permitAll()
                .requestMatchers("/api/v1/admin/**").hasRole("SUPER_ADMIN")
                .requestMatchers(HttpMethod.GET, "/api/v1/institute/contact").authenticated()
                .requestMatchers("/api/v1/import/**").hasRole("INSTITUTE_ADMIN")
                .requestMatchers("/api/v1/institute/**").hasRole("INSTITUTE_ADMIN")
                .requestMatchers("/api/v1/dashboard/super-admin").hasRole("SUPER_ADMIN")
                .requestMatchers("/api/v1/dashboard/admin").hasRole("INSTITUTE_ADMIN")
                .requestMatchers("/api/v1/dashboard/teacher").hasRole("TEACHER")
                .requestMatchers("/api/v1/dashboard/student").hasRole("STUDENT")
                .requestMatchers(HttpMethod.GET, "/api/v1/students/me/**").hasRole("STUDENT")
                .requestMatchers(HttpMethod.PUT, "/api/v1/students/me").hasRole("STUDENT")
                .requestMatchers(HttpMethod.POST, "/api/v1/students/*/parent-login").hasRole("INSTITUTE_ADMIN")
                .requestMatchers("/api/v1/students/**").hasAnyRole("INSTITUTE_ADMIN", "TEACHER")
                // Align with TeacherController @PreAuthorize (list/get allow TEACHER)
                .requestMatchers(HttpMethod.GET, "/api/v1/teachers/**").hasAnyRole("INSTITUTE_ADMIN", "TEACHER")
                .requestMatchers("/api/v1/teachers/**").hasRole("INSTITUTE_ADMIN")
                .requestMatchers("/api/v1/parent/**").hasRole("PARENT")
                .requestMatchers("/api/v1/notifications/**").authenticated()
                .requestMatchers(HttpMethod.GET, "/api/v1/exams/**").hasAnyRole("INSTITUTE_ADMIN", "TEACHER", "STUDENT", "PARENT")
                .requestMatchers("/api/v1/exams/**").hasAnyRole("INSTITUTE_ADMIN", "TEACHER")
                .requestMatchers(HttpMethod.GET, "/api/v1/courses/**", "/api/v1/subjects/**")
                    .hasAnyRole("INSTITUTE_ADMIN", "TEACHER")
                .requestMatchers("/api/v1/courses/**", "/api/v1/subjects/**")
                    .hasRole("INSTITUTE_ADMIN")
                .requestMatchers(HttpMethod.GET, "/api/v1/batches/*/attendance").hasAnyRole("INSTITUTE_ADMIN", "TEACHER")
                .requestMatchers(HttpMethod.POST, "/api/v1/batches/*/attendance").hasAnyRole("INSTITUTE_ADMIN", "TEACHER")
                .requestMatchers(HttpMethod.GET, "/api/v1/batches/**").hasAnyRole("INSTITUTE_ADMIN", "TEACHER", "STUDENT")
                .requestMatchers("/api/v1/batches/**").hasRole("INSTITUTE_ADMIN")
                .requestMatchers(HttpMethod.GET, "/api/v1/notices/**").hasAnyRole("INSTITUTE_ADMIN", "TEACHER", "STUDENT", "PARENT")
                .requestMatchers("/api/v1/notices/**").hasAnyRole("INSTITUTE_ADMIN", "TEACHER")
                .requestMatchers(HttpMethod.GET, "/api/v1/materials/**").hasAnyRole("INSTITUTE_ADMIN", "TEACHER", "STUDENT")
                .requestMatchers(HttpMethod.POST, "/api/v1/files/upload").hasAnyRole("INSTITUTE_ADMIN", "TEACHER")
                .requestMatchers(HttpMethod.GET, "/api/v1/files/**").authenticated()
                .requestMatchers("/api/v1/materials/**").hasAnyRole("INSTITUTE_ADMIN", "TEACHER")
                .requestMatchers(HttpMethod.GET, "/api/v1/fees/**").hasAnyRole("INSTITUTE_ADMIN", "STUDENT")
                .requestMatchers("/api/v1/fees/**").hasRole("INSTITUTE_ADMIN")
                .requestMatchers(HttpMethod.GET, "/api/v1/assignments/**").hasAnyRole("INSTITUTE_ADMIN", "TEACHER", "STUDENT")
                .requestMatchers(HttpMethod.POST, "/api/v1/assignments/*/submissions").hasRole("STUDENT")
                .requestMatchers("/api/v1/assignments/**").hasAnyRole("INSTITUTE_ADMIN", "TEACHER")
                .anyRequest().authenticated())
            .authenticationProvider(authenticationProvider)
            .addFilterBefore(jwtAuthenticationFilter, UsernamePasswordAuthenticationFilter.class)
            .exceptionHandling(ex -> ex
                .authenticationEntryPoint((request, response, authException) -> {
                    response.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
                    response.setContentType("application/json");
                    response.getWriter().write(
                        "{\"success\":false,\"error\":{\"code\":\"UNAUTHORIZED\",\"message\":\"Authentication required\"}}");
                })
                .accessDeniedHandler((request, response, accessDeniedException) -> {
                    response.setStatus(HttpServletResponse.SC_FORBIDDEN);
                    response.setContentType("application/json");
                    response.getWriter().write(
                        "{\"success\":false,\"error\":{\"code\":\"ACCESS_DENIED\",\"message\":\"You do not have permission for this action\"}}");
                }))
            .headers(headers -> headers.frameOptions(frame -> frame.sameOrigin()));

        return http.build();
    }

    @Bean
    public AuthenticationManager authenticationManager(AuthenticationConfiguration config)
            throws Exception {
        return config.getAuthenticationManager();
    }

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    @Bean
    public CorsConfigurationSource corsConfigurationSource() {
        CorsConfiguration config = new CorsConfiguration();
        java.util.LinkedHashSet<String> originPatterns = new java.util.LinkedHashSet<>(
            java.util.Arrays.stream(allowedOriginPatterns.split(","))
                .map(String::trim)
                .filter(origin -> !origin.isEmpty())
                .collect(java.util.stream.Collectors.toCollection(java.util.LinkedHashSet::new)));
        if (originPatterns.isEmpty()) {
            originPatterns.add("http://localhost:3000");
            originPatterns.add("https://*.vercel.app");
        }
        java.util.Arrays.stream(allowedOrigins.split(","))
            .map(String::trim)
            .filter(origin -> !origin.isEmpty())
            .forEach(originPatterns::add);
        config.setAllowedOriginPatterns(originPatterns.stream().toList());
        config.setAllowedMethods(List.of("GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"));
        config.setAllowedHeaders(List.of("*"));
        config.setAllowCredentials(true);

        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", config);
        return source;
    }
}

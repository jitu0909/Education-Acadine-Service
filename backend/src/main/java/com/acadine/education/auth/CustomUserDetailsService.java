package com.acadine.education.auth;

import com.acadine.education.common.security.PortalProfileService;
import com.acadine.education.common.security.UserPrincipal;
import com.acadine.education.user.entity.User;
import com.acadine.education.user.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class CustomUserDetailsService implements UserDetailsService {

    private final UserRepository userRepository;
    private final PortalProfileService portalProfileService;

    @Override
    public UserDetails loadUserByUsername(String email) throws UsernameNotFoundException {
        User user = userRepository.findByEmail(email)
            .orElseThrow(() -> new UsernameNotFoundException("User not found: " + email));
        return toPrincipal(user);
    }

    public UserDetails loadUserById(Long id) {
        User user = userRepository.findById(id)
            .orElseThrow(() -> new UsernameNotFoundException("User not found: " + id));
        return toPrincipal(user);
    }

    private UserPrincipal toPrincipal(User user) {
        UserPrincipal base = UserPrincipal.builder()
            .id(user.getId())
            .email(user.getEmail())
            .password(user.getPasswordHash())
            .role(user.getRole())
            .tenantId(user.getTenantId())
            .firstName(user.getFirstName())
            .lastName(user.getLastName())
            .active("ACTIVE".equals(user.getStatus()))
            .build();
        return portalProfileService.enrich(base);
    }
}

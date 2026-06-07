package com.asquare.statiox.config;

import com.asquare.statiox.entity.Role;
import com.asquare.statiox.entity.User;
import com.asquare.statiox.enums.RoleType;
import com.asquare.statiox.repository.RoleRepository;
import com.asquare.statiox.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;

@Component
@RequiredArgsConstructor
public class DataInitializer implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(DataInitializer.class);

    private final RoleRepository roleRepository;
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    @Transactional
    public void run(String... args) {
        seedRoles();
        seedDefaultManager();
    }

    private void seedRoles() {
        List<Object[]> roleDefs = List.of(
            new Object[]{RoleType.LECTURER,           new BigDecimal("500.00")},
            new Object[]{RoleType.PROFESSOR,          new BigDecimal("1000.00")},
            new Object[]{RoleType.HEAD_OF_DEPARTMENT, new BigDecimal("2000.00")},
            new Object[]{RoleType.DEAN,               new BigDecimal("5000.00")},
            new Object[]{RoleType.PRINCIPAL,          new BigDecimal("10000.00")},
            new Object[]{RoleType.MANAGER,            new BigDecimal("50000.00")}
        );

        for (Object[] def : roleDefs) {
            RoleType type = (RoleType) def[0];
            if (roleRepository.findByName(type).isEmpty()) {
                roleRepository.save(Role.builder()
                        .name(type)
                        .maxPurchaseValue((BigDecimal) def[1])
                        .build());
                log.info("Seeded role: {}", type);
            }
        }
    }

    private void seedDefaultManager() {
        String managerEmail = "admin@statiox.com";
        if (!userRepository.existsByEmail(managerEmail)) {
            Role managerRole = roleRepository.findByName(RoleType.MANAGER)
                    .orElseThrow(() -> new IllegalStateException("MANAGER role not seeded"));
            User manager = User.builder()
                    .fullName("System Admin")
                    .email(managerEmail)
                    .password(passwordEncoder.encode("Admin@123"))
                    .role(managerRole)
                    .build();
            userRepository.save(manager);
            log.info("Default manager created: {} / Admin@123", managerEmail);
        }
    }
}

package com.easyticket.config;

import com.easyticket.entity.User;
import com.easyticket.enums.UserRole;
import com.easyticket.exception.ApiException;
import com.easyticket.repository.UserRepository;
import com.easyticket.service.UserService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;

@Component
public class AdminInitializer implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(AdminInitializer.class);

    private final UserService userService;
    private final UserRepository users;
    private final String email;
    private final String password;
    private final String name;

    public AdminInitializer(
            UserService userService,
            UserRepository users,
            @Value("${app.admin.email:}") String email,
            @Value("${app.admin.password:}") String password,
            @Value("${app.admin.name:}") String name
    ) {
        this.userService = userService;
        this.users = users;
        this.email = email == null ? "" : email.trim();
        this.password = password == null ? "" : password;
        this.name = name == null ? "" : name.trim();
    }

    @Override
    public void run(String... args) {
        boolean any = !email.isBlank() || !password.isBlank() || !name.isBlank();
        if (!any) {
            return;
        }
        if (email.isBlank() || password.isBlank() || name.isBlank()) {
            throw new IllegalStateException("Set ADMIN_EMAIL, ADMIN_PASSWORD, and ADMIN_FULL_NAME together");
        }
        if (password.length() < 8 || password.length() > 72) {
            throw new IllegalStateException("ADMIN_PASSWORD must be 8 to 72 characters");
        }
        User existing = users.findByEmail(UserService.normalizeEmail(email)).orElse(null);
        if (existing != null) {
            if (existing.getRole() != UserRole.ADMIN) {
                throw new IllegalStateException("ADMIN_EMAIL is already registered with a different role");
            }
            log.info("Initial admin account already exists");
            return;
        }
        try {
            userService.createAdmin(name, email, password);
            log.info("Created the initial admin account");
        } catch (ApiException ex) {
            if (ex.getStatus() == HttpStatus.CONFLICT) {
                log.info("Initial admin account already exists");
                return;
            }
            throw ex;
        }
    }
}

package com.easyticket.config;

import com.easyticket.entity.User;
import com.easyticket.enums.UserRole;
import com.easyticket.repository.UserRepository;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.security.crypto.password.PasswordEncoder;

import static org.assertj.core.api.Assertions.assertThat;

@SpringBootTest(properties = {
        "app.admin.email=owner@example.com",
        "app.admin.password=admin-pass-1",
        "app.admin.name=Platform Owner"
})
class AdminInitializerTest {

    @Autowired
    private UserRepository users;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private AdminInitializer adminInitializer;

    @Test
    void createsOneAdminAndDoesNotDuplicateIt() throws Exception {
        User admin = users.findByEmail("owner@example.com").orElseThrow();
        assertThat(admin.getRole()).isEqualTo(UserRole.ADMIN);
        assertThat(admin.getFullName()).isEqualTo("Platform Owner");
        assertThat(admin.getPassword()).startsWith("$2");
        assertThat(passwordEncoder.matches("admin-pass-1", admin.getPassword())).isTrue();

        long admins = users.findAll().stream().filter(user -> user.getRole() == UserRole.ADMIN).count();
        adminInitializer.run();
        assertThat(users.findAll()).filteredOn(user -> user.getRole() == UserRole.ADMIN).hasSize((int) admins);
        assertThat(users.findByEmail("owner@example.com")).isPresent();
    }
}

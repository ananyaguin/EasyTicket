package com.easyticket.repository;

import java.util.Optional;

import com.easyticket.entity.User;
import com.easyticket.enums.UserRole;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface UserRepository extends JpaRepository<User, Long> {

    Optional<User> findByEmail(String email);

    boolean existsByEmail(String email);

    long countByRole(UserRole role);

    long countByRoleAndEnabledTrue(UserRole role);

    @Query("""
            select user from User user
            where (:role is null or user.role = :role)
              and (
                :query is null
                or lower(user.fullName) like lower(concat('%', :query, '%'))
                or lower(user.email) like lower(concat('%', :query, '%'))
              )
            """)
    Page<User> searchForAdmin(@Param("role") UserRole role, @Param("query") String query, Pageable pageable);
}

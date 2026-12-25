
package com.gymflow.backend.models.repositories;

import com.gymflow.backend.models.entities.Member;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;

import java.util.Optional;
import java.util.UUID;

public interface MemberRepository extends JpaRepository<Member, UUID>,
        JpaSpecificationExecutor<Member> {

    boolean existsByEmailIgnoreCase(String email);

    boolean existsByEmailIgnoreCaseAndIdNot(String email, UUID id);

    Optional<Member> findByEmailIgnoreCase(String email);

    Optional<Member> findByUserId(Long userId);

    boolean existsByUserId(Long userId);
}

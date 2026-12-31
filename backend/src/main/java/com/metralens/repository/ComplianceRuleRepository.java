package com.metralens.repository;

import com.metralens.entity.ComplianceRule;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface ComplianceRuleRepository extends JpaRepository<ComplianceRule, Long> {
    Optional<ComplianceRule> findByRuleCode(String ruleCode);
    List<ComplianceRule> findByActiveTrueOrderByRuleCodeAsc();
    List<ComplianceRule> findAllByOrderByRuleCodeAsc();
}

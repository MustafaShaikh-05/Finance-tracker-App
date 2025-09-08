package com.myapp.finance_tracker.repository;

import com.myapp.finance_tracker.model.Transaction;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface TransactionRepository extends JpaRepository<Transaction,Long> {
    Optional<Transaction> findByDescriptionAndAmount(String description,Double amount);
}

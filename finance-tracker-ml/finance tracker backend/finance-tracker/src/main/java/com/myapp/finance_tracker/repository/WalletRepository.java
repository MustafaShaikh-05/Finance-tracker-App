package com.myapp.finance_tracker.repository;

import com.myapp.finance_tracker.model.Wallet;
import org.springframework.data.jpa.repository.JpaRepository;

public interface WalletRepository extends JpaRepository<Wallet,Long> {
}

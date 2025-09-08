package com.myapp.finance_tracker.controller;

import com.myapp.finance_tracker.model.Wallet;
import com.myapp.finance_tracker.repository.WalletRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/wallet")
@RequiredArgsConstructor
public class WalletController {


     private final WalletRepository walletRepository;

     @GetMapping
    public Wallet getWallet()
     {
         List<Wallet> wallets = walletRepository.findAll();
         if(wallets.isEmpty()) {
             Wallet newWallet = new Wallet(0.0);
             return walletRepository.save(newWallet);
         }
         return wallets.get(0);
     }

    // Update wallet balance
    @PutMapping
    public Wallet updateWallet(@RequestBody Wallet wallet) {
        List<Wallet> wallets = walletRepository.findAll();
        Wallet w;
        if(wallets.isEmpty()) {
            w = new Wallet(wallet.getBalance());
        } else {
            w = wallets.get(0);
            w.setBalance(wallet.getBalance());
        }
        return walletRepository.save(w);
    }
}


package com.myapp.finance_tracker.controller;

import com.myapp.finance_tracker.model.Wallet;
import com.myapp.finance_tracker.repository.WalletRepository;
import lombok.RequiredArgsConstructor;
import com.myapp.finance_tracker.model.Transaction;
import com.myapp.finance_tracker.repository.TransactionRepository;
import com.myapp.finance_tracker.service.MLService;
import org.springframework.web.bind.annotation.*;

import java.io.Serializable;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/transactions")
@RequiredArgsConstructor
public class TransactionController {

    private final TransactionRepository repository;
    private final MLService mlService;
    private final WalletRepository walletRepository;

    @PostMapping
    public Map<String, Object> addTransaction(@RequestBody Transaction tx) {
        Optional<Transaction> existing = repository.findByDescriptionAndAmount(tx.getDescription(), tx.getAmount());

        if (existing.isPresent()) {
            Transaction found = existing.get();
            return Map.of(
                    "transaction", found,
                    "suggestions", List.of(
                            Map.of("category", found.getCategory(), "probability", 1.0)
                    )
            );
        }

        Map<String, Object> mlResponse = null;

        if (tx.getCategory() == null || tx.getCategory().trim().isEmpty()) {
            mlResponse = mlService.getCategoryWithSuggestions(tx.getDescription());
            String predicted = mlResponse.get("predicted_category").toString();
            tx.setCategory(predicted);
        }

        Transaction saved = repository.save(tx);

        // 🔥 Ensure suggestions never null/empty
        List<Map<String, ? extends Serializable>> suggestions;
        if (mlResponse != null
                && mlResponse.get("top_categories") instanceof List<?>
                && !((List<?>) mlResponse.get("top_categories")).isEmpty()) {

            List<?> topList = (List<?>) mlResponse.get("top_categories");

            suggestions = topList.stream()
                    .filter(o -> o instanceof List)
                    .map(o -> {
                        List<?> arr = (List<?>) o;
                        String category = arr.get(0).toString();
                        Double probability = Double.parseDouble(arr.get(1).toString());
                        return Map.of("category", category, "probability", probability);
                    })
                    .collect(Collectors.toList());  // ✅ FIXED: using collect(Collectors.toList()) instead of .toList()

        } else {
            suggestions = List.of(
                    Map.of("category", saved.getCategory(), "probability", 1.0)
            );
        }

        System.out.println("Final Suggestions: " + suggestions);

        // Wallet Code
        List<Wallet> wallets = walletRepository.findAll();
        if(!wallets.isEmpty()) {
            Wallet w = wallets.get(0);
            w.setBalance(w.getBalance() - tx.getAmount());
            walletRepository.save(w);
        }

        Transaction savedWallet = repository.save(tx);

        return Map.of(
                "transaction", saved,
                "suggestions", suggestions
        );
    }

    @GetMapping
    public List<Transaction> getAllTransactions() {
        return repository.findAll();
    }

    @PutMapping("/{id}")
    public Transaction updateCategory(@PathVariable Long id, @RequestBody Map<String, String> body) {
        Transaction tx = repository.findById(id).orElseThrow(() -> new RuntimeException("TARANSACTION NOT FOUND"));

        if (body.containsKey("category")) {
            tx.setCategory(body.get("category"));
        }
        return repository.save(tx);
    }

    @DeleteMapping("/{id}")
    public Map<String, String> deleteTransaction(@PathVariable Long id) {
        repository.deleteById(id);
        return Map.of("status", "success", "message", "Transaction deleted");
    }

}
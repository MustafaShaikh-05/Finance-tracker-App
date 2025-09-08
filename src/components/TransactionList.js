import React from "react";

const TransactionList = ({ transactions, onSuggestionClick }) => {
  return (
    <div className="transaction-list">
      <h2>Transactions</h2>
      <ul>
        {transactions.map((tx) => (
          <li key={tx.id}>
            <strong>{tx.description}</strong> - ${tx.amount}  
            <span className="category">({tx.category})</span>

            {/* Show suggestions if available */}
            {tx.suggestions && tx.suggestions.length > 0 && (
              <div className="suggestions">
                {tx.suggestions.map((s, idx) => (
                  <button
                    key={idx}
                    className="suggestion-btn"
                    onClick={() => onSuggestionClick(tx.id, s.category)}
                  >
                    {s.category} ({(s.probability * 100).toFixed(1)}%)
                  </button>
                ))}
              </div>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
};

export default TransactionList;
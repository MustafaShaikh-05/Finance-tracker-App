import React, { useState, useEffect } from "react";
import "./App.css";

function App() {
  const [description, setDescription] = useState("");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("");
  const [transactions, setTransactions] = useState([]);
  const [lastSuggestions, setLastSuggestions] = useState([]);
  const [hoveredSuggestion, setHoveredSuggestion] = useState(null);
  const [wallet, setWallet] = useState(0);
  const [messages, setMessages] = useState([]);
  const [toast, setToast] = useState(null);

  // Fetch transactions and wallet on load
  useEffect(() => {
    fetch("http://localhost:8081/transactions")
      .then((res) => res.json())
      .then((data) => setTransactions(data))
      .catch((err) => console.error("Error fetching transactions:", err));

    fetch("http://localhost:8081/wallet")
      .then((res) => res.json())
      .then((data) => setWallet(parseFloat(data.balance ?? 0)))
      .catch((err) => console.error("Error fetching wallet:", err));
  }, []);

  // Update wallet API
  const updateWallet = (newBalance) => {
    if (newBalance < 0) {
      alert("Wallet Balance cannot be negative");
      return;
    }
    if (newBalance > 10000000) {
      alert("Wallet Balance cannot exceed ₹1 Crore!");
      return;
    }

    fetch("http://localhost:8081/wallet", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ balance: newBalance }),
    })
      .then((res) => res.json())
      .then((data) => setWallet(data.balance))
      .catch((err) => console.error("Error updating wallet:", err));
  };

  // Advice messages pool
  const advicePool = [
    "💡 You spent wisely! Keep up the good saving habit.",
    "⚠ Moderate spending detected. Watch your expenses.",
    "🚨 Caution! This transaction consumes a significant part of your wallet.",
    "❌ High spend! Consider cutting down on unnecessary expenses.",
    "🌟 Great! Only a small portion of wallet used.",
    "🔥 Spending is rising, consider saving more this week.",
    "🛑 You are approaching 50% of wallet spent, keep an eye!",
    "💰 Balance is decreasing, maybe reduce weekend splurges.",
    "🎯 Keep control! Track your spending closely.",
    "🧾 Did you really need that? Reflect on this purchase.",
    "✅ Good! You are under budget for today.",
    "📉 Alert! Spending trend is higher than usual.",
    "💳 Be mindful! Avoid overspending on non-essential items.",
    "🏦 Reminder: Save some money for emergencies.",
    "🕒 Weekly spending is high, plan next week carefully."
  ];

  // Generate advice message based on spend
  const generateAdvice = (txAmount) => {
    if (!wallet) return null;
    const spentPercentage = ((txAmount / (wallet + txAmount)) * 100).toFixed(0);
    let filteredPool = [];

    if (spentPercentage < 20) filteredPool = advicePool.slice(0, 5);
    else if (spentPercentage < 50) filteredPool = advicePool.slice(5, 9);
    else if (spentPercentage < 80) filteredPool = advicePool.slice(9, 13);
    else filteredPool = advicePool.slice(13);

    // Randomly pick one message from filtered pool
    const randomAdvice =
      filteredPool[Math.floor(Math.random() * filteredPool.length)];
    return { text: randomAdvice, type: spentPercentage < 50 ? "tip" : spentPercentage < 80 ? "warning" : "danger" };
  };

  // Add new transaction
  const addTransaction = () => {
    const amt = parseFloat(amount);
    if (isNaN(amt) || amt <= 0) {
      alert("Amount must be greater than 0!");
      return;
    }
    if (amt > wallet) {
      alert("Insufficient wallet balance!");
      return;
    }

    const tx = { description, amount: amt, category };

    fetch("http://localhost:8081/transactions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(tx),
    })
      .then((res) => res.json())
      .then((data) => {
        const savedTx = data.transaction || data;
        const suggestions = data.suggestions || [];

        setTransactions((prev) => [...prev, savedTx]);
        setLastSuggestions(suggestions);
        setDescription("");
        setAmount("");
        setCategory("");
        setHoveredSuggestion(null);

        // Deduct amount from wallet
        const newBalance = wallet - parseFloat(savedTx.amount);
        setWallet(newBalance);
        updateWallet(newBalance);

        // Generate advice message
        const advice = generateAdvice(parseFloat(savedTx.amount));
        if (advice) {
          //setMessages((prev) => [advice, ...prev]);
          setToast(advice);
          setTimeout(() => setToast(null),5500);
        }
      })
      .catch((err) => console.error("Error adding transaction:", err));
  };

  // Update category
  const handleSuggestionClick = (txId, newCategory) => {
    fetch(`http://localhost:8081/transactions/${txId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ category: newCategory }),
    })
      .then((res) => res.json())
      .then((updatedTx) => {
        setTransactions((prev) =>
          prev.map((tx) => (tx.id === updatedTx.id ? updatedTx : tx))
        );
        setLastSuggestions([]);
        setHoveredSuggestion(null);
      })
      .catch((err) => console.error("Error updating category:", err));
  };

  // Delete transaction
  const deleteTransaction = (txId) => {
    fetch(`http://localhost:8081/transactions/${txId}`, {
      method: "DELETE",
    })
      .then((res) => {
        if (res.ok) {
          setTransactions((prev) => prev.filter((tx) => tx.id !== txId));
        }
      })
      .catch((err) => console.error("Error deleting transaction:", err));
  };

  return (
    <div className="app-container">

      {/* Toast Advice */}
    {toast && (
  <div className={`toast ${toast.type}`}>
    {toast.text}
  </div>
)}

      <header>
        <h1>Finance Tracker by Mustafa</h1>
      </header>

      <div className="dashboard">
        {/* Wallet */}
        <div className="wallet-box">
          <h3>Wallet Balance: ₹{wallet != null ? wallet.toFixed(2) : "Loading..."}</h3>
          <input
            type="number"
            placeholder="Set Wallet Balance"
            value={wallet}
            onChange={(e) => setWallet(parseFloat(e.target.value))}
          />
          <button onClick={() => updateWallet(wallet)}>Update Wallet</button>
        </div>

        
        {/* ML Suggestions  */}
        {lastSuggestions.length > 0 && (
          <div className="suggestions-box top-suggestions-card">
            <h3>ML Suggestions - Choose Best Matching Category for your Finance</h3>
            <div className="suggestions-tags">
              {lastSuggestions.map((s, idx) => {
                const cat = s.category || "Unknown";
                const probability =
                  s.probability != null ? (s.probability * 100).toFixed(1) : null;
                return (
                  <span
                    key={idx}
                    className={`top-suggestion-tag category-${cat.toLowerCase()}`}
                    title={probability ? `${probability}%` : ""}
                    onMouseEnter={() => setHoveredSuggestion(s)}
                    onMouseLeave={() => setHoveredSuggestion(null)}
                    onClick={() =>
                      handleSuggestionClick(
                        transactions[transactions.length - 1].id,
                        cat
                      )
                    }
                  >
                    {cat}
                    {probability && ` (${probability}%)`}
                  </span>
                );
              })}
            </div>
          </div>
        )}
      </div>

        {/* Transaction Form */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            addTransaction();
          }}
        >
          <input
            type="text"
            placeholder="Description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            required
          />
          <input
            type="number"
            placeholder="Amount"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            required
          />
          <input
            type="text"
            placeholder="Category (optional)"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          />
          <button type="submit">Add Transaction</button>
        </form>


      {/* Advice Messages */}
      {messages.length > 0 && (
        <div className="messages-box">
          <h3>💬 Advice & Alerts</h3>
          <ul>
            {messages.map((msg, idx) => (
              <li key={idx} className={`message-${msg.type}`}>
                {msg.text}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Transactions List */}
      <div className="transactions-section">
        <h2>All Transactions</h2>
        <ul className="transaction-list">
          {transactions.map((tx) => (
            <li key={tx.id}>
              <span>
                <strong>{tx.description}</strong>
                <span className="amount">₹{tx.amount}</span>
              </span>
              <span
                className={`category category-${tx.category?.toLowerCase() || "unknown"}`}
              >
                {tx.category || "Unknown"}
              </span>
              <button
                className="delete-btn"
                onClick={() => deleteTransaction(tx.id)}
              >
                Delete
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export default App;
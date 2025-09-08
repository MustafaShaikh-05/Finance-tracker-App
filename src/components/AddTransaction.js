import React, { useState } from "react";
import axios from "axios";

function AddTransaction() {
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("");
  const [amount, setAmount] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    console.log("Submitting ",{description, category, amount});
    try {
      const res = await axios.post("http://localhost:8081/transactions", {
        description,
        category,
        amount
      });
      console.log(res.data);
      alert("Transaction added!");
    } catch (err) {
      console.error(err.response?.data || err.message);
      alert("Error: " + (err.response?.data?.error || err.message));
    }
  };

  return (
    <form onSubmit={handleSubmit}>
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
  );
}

export default AddTransaction;
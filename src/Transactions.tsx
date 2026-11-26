
import React, { useEffect, useState } from "react";
// @ts-expect-error CSS imports are handled by the bundler.
import "./Transactions.css";
import { useAuth } from "./AuthContext";

interface TransactionsProps {
  onBack: () => void;
}

interface Category {
  id: string;
  categoryName: string;
  type: string;
  icon: string;
  color: string;
}

interface Transaction {
  transactionDate: string;
  description: string;
  currency: string;
  categoryName: string;
  amount: number;
  id: string;
}

const CATEGORIES_API_URL = process.env.REACT_APP_CATEGORIES_URL;
const TRANSACTIONS_API_URL = process.env.REACT_APP_TRANSACTIONS_URL;

const Transactions: React.FC<TransactionsProps> = ({ onBack }) => {

  // Filter states
  const [filteredDuration, setFilteredDuration] = useState<string>("");
  const [filteredType, setFilteredType] = useState<string>("");
  const [filteredCategory, setFilteredCategory] = useState<string>("");

  // Data states
  const [categories, setCategories] = useState<Category[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);

  // Loading and error states
  const [error, setError] = useState<string>("");
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isTransactionsLoading, setIsTransactionsLoading] = useState<boolean>(false);

  const { user } = useAuth();

  // Fetch categories when user is authenticated
  useEffect(() => {
    if (user?.token) {
      fetchCategories();
    }
  }, [user?.token]);

  // Fetch categories
  const fetchCategories = async () => {
    setIsLoading(true);
    setError("");

    try {
      if (!CATEGORIES_API_URL) {
        throw new Error("Categories API URL is not configured.");
      }

      const response = await fetch(CATEGORIES_API_URL, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
          Authorization: `Bearer ${user?.token}`,
        },
      });

      if (!response.ok) {
        throw new Error("Failed to fetch categories.");
      }

      const categoriesData: Category[] = await response.json();

      setCategories(categoriesData);

    } catch (error) {
      console.error("Error fetching categories:", error);

      setError(
        error instanceof Error
          ? error.message
          : "Failed to load categories."
      );
    } finally {
      setIsLoading(false);
    }
  };

  // Fetch transactions when Get Data is clicked
  const getTransactions = async () => {

    setIsTransactionsLoading(true);
    setError("");
    setTransactions([]);

    try {
      if (!TRANSACTIONS_API_URL) {
        throw new Error("Transactions API URL is not configured.");
      }

      const response = await fetch(TRANSACTIONS_API_URL, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
          Authorization: `Bearer ${user?.token}`,
        },
      });

      if (!response.ok) {
        const errorDetails = await response.text();

        console.error("API Error:", response.status, errorDetails);

        throw new Error(
          `Failed to fetch transactions. HTTP Status: ${response.status}`
        );
      }

      const transactionsData: Transaction[] = await response.json();

      if (!Array.isArray(transactionsData)) {
        throw new Error("Invalid transactions API response.");
      }

      console.log("Transactions Data:", transactionsData);

      setTransactions(transactionsData);

    } catch (error) {
      console.error("Error fetching transactions:", error);

      setError(
        error instanceof Error
          ? error.message
          : "Failed to load transactions."
      );

    } finally {
      setIsTransactionsLoading(false);
    }
  };

  // Format transaction date
  const formatDate = (date: string) => {
    const parsedDate = new Date(date);

    if (isNaN(parsedDate.getTime())) {
      return "Invalid date";
    }

    return parsedDate.toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "2-digit",
    });
  };

  // Format transaction amount
  const formatCurrency = (amount: number, currency: string) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: currency,
    }).format(amount);
  };

  // Determine transaction type from category
  const getTransactionType = (categoryName: string) => {
    const matchingCategory = categories.find(
      (item) =>
        item.categoryName.toLowerCase() ===
        categoryName.toLowerCase()
    );

    return matchingCategory?.type ?? "";
  };

  // Handle duration selection
  const handleDurationChange = (value: string) => {
    setFilteredDuration(value);
    setFilteredType("");
    setFilteredCategory("");
    setTransactions([]);
    setError("");
  };

  // Handle type selection
  const handleTypeChange = (value: string) => {
    setFilteredType(value);
    setFilteredCategory("");
    setTransactions([]);
    setError("");
  };

  // Handle category selection
  const handleCategoryChange = (value: string) => {
    setFilteredCategory(value);
    setTransactions([]);
    setError("");
  };

  return (
    <div className="transactions-container">

      <h2>Select Filter To View Transactions</h2>

      {/* Filter section */}
      <div className="transactions-form-group">

        {/* Duration */}
        <div className="form-field">
          <label htmlFor="filteredDuration">Duration</label>

          <select
            id="filteredDuration"
            value={filteredDuration}
            onChange={(e) => handleDurationChange(e.target.value)}
            required
          >
            <option value="">Select Duration</option>
            <option value="Daily">Daily</option>
            <option value="Weekly">Weekly</option>
            <option value="Bi-Weekly">Bi-Weekly</option>
            <option value="Monthly">Monthly</option>
            <option value="Quarterly">Quarterly</option>
            <option value="Half-Yearly">Half-Yearly</option>
            <option value="Yearly">Yearly</option>
          </select>
        </div>

        {/* Type */}
        <div className="form-field">
          <label htmlFor="filteredType">Type</label>

          <select
            id="filteredType"
            value={filteredType}
            onChange={(e) => handleTypeChange(e.target.value)}
            disabled={!filteredDuration}
            required
          >
            <option value="">Select Type</option>
            <option value="Expense">Expense</option>
            <option value="Income">Income</option>
          </select>
        </div>

        {/* Category */}
        <div className="form-field">
          <label htmlFor="filteredCategory">Category</label>

          <select
            id="filteredCategory"
            value={filteredCategory}
            onChange={(e) => handleCategoryChange(e.target.value)}
            disabled={!filteredType}
            required
          >
            <option value="">
              {isLoading
                ? "Loading categories..."
                : "Select a category"}
            </option>

            {categories
              .filter(
                (item) =>
                  item.type.toLowerCase() ===
                  filteredType.toLowerCase()
              )
              .map((item) => (
                <option key={item.id} value={item.id}>
                  {item.categoryName}
                </option>
              ))}
          </select>
        </div>

        {/* Get Data button */}
        <div className="form-field">
          <label>&nbsp;</label>

          <button
            type="button"
            className="transactions-action-button"
            disabled={
              !filteredDuration ||
              !filteredType ||
              !filteredCategory ||
              isTransactionsLoading
            }
            onClick={() => getTransactions()}
          >
            {isTransactionsLoading ? "Loading..." : "Get Data"}
          </button>
        </div>

      </div>
      {/* End filter section */}

      {/* Error message */}
      {error && (
        <div className="transactions-error">
          {error}
        </div>
      )}

      {/* Loading message */}
      {isTransactionsLoading && (
        <div className="transactions-empty">
          Loading transactions...
        </div>
      )}

      {/* Transaction results */}
      {!isTransactionsLoading && transactions.length > 0 && (
        <div className="transactions-results">

          <h3>Transaction History</h3>

          <div className="transactions-table-wrapper">

            <table className="transactions-table">

              <thead>
                <tr>
                  <th>Date</th>
                  <th>Description</th>
                  <th>Category</th>
                  <th>Type</th>
                  <th className="amount-column">Amount</th>
                </tr>
              </thead>

              <tbody>

                {transactions.map((transaction) => {

                  const type = getTransactionType(
                    transaction.categoryName
                  );

                  const isIncome =
                    type.toLowerCase() === "income";

                  return (
                    <tr key={transaction.id}>

                      <td>
                        {formatDate(transaction.transactionDate)}
                      </td>

                      <td>
                        {transaction.description}
                      </td>

                      <td>
                        {transaction.categoryName}
                      </td>

                      <td>
                        <span
                          className={
                            isIncome
                              ? "transaction-type income"
                              : "transaction-type expense"
                          }
                        >
                          {type || "Unknown"}
                        </span>
                      </td>

                      <td
                        className={`amount-column ${
                          isIncome
                            ? "income-amount"
                            : "expense-amount"
                        }`}
                      >
                        {isIncome ? "+" : "-"}
                        {formatCurrency(
                          Math.abs(transaction.amount),
                          transaction.currency
                        )}
                      </td>

                    </tr>
                  );

                })}

              </tbody>

            </table>

          </div>

        </div>
      )}

      {/* No transactions found */}
      {!isTransactionsLoading &&
        !error &&
        transactions.length === 0 &&
        filteredCategory && (
          <div className="transactions-empty">
            No transactions found.
          </div>
        )}

      {/* Back button */}
      <button
        type="button"
        className="transactions-action-button transactions-back-button"
        onClick={onBack}
      >
        Back to Dashboard
      </button>

    </div>
  );
};

export default Transactions;
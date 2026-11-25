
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

const CATEGORIES_API_URL = process.env.REACT_APP_CATEGORIES_URL;

const Transactions: React.FC<TransactionsProps> = ({ onBack }) => {
  const [filteredDuration, setFilteredDuration] = React.useState<string>("");
  const [filteredType, setFilteredType] = React.useState<string>("");
  const [filteredCategory, setFilteredCategory] = React.useState<string>("");
  const [categories, setCategories] = useState<Category[]>([]);
  const [category, setCategory] = useState<string>('');
  const [error, setError] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const { user } = useAuth();
  
      useEffect(() => {
          if(user?.token) {
              fetchCategories();
          }
      }, [user?.token]);

       const fetchCategories = async() => {

        setIsLoading(true);
        setError('');

        try{
            if (!CATEGORIES_API_URL) {
                throw new Error('Categories API URL is not configured.');
            }

            const data = await fetch(CATEGORIES_API_URL, {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json',
                    Accept: 'application/json',
                    Authorization: `Bearer ${user?.token}`,
                },
            });

            if (!data.ok) {
                throw new Error('Failed to fetch categories');
            }

            const categoriesData: Category[] = await data.json();
            setCategories(categoriesData);
        } catch (error) {
            console.error('Error fetching categories:', error);
            setError('Failed to load categories. Please try again later.');
        } finally {
            setIsLoading(false);
        }
    }


  // Handle duration selection
  const handleDurationChange = (value: string) => {
    setFilteredDuration(value);
    setFilteredType("");
    setFilteredCategory("");
  };

  // Handle type selection
  const handleTypeChange = (value: string) => {
    setFilteredType(value);
    setFilteredCategory("");
  };

  return (
    <div className="transactions-container">
      <h2>Select Filter To View Transactions</h2>

      <div className="transactions-form-group">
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

        <div className="form-field">
          <label htmlFor="filteredCategory">Category</label>
          <select
                id="filteredCategory"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                required
                disabled={!filteredType}
                >
                <option value="">
                    {isLoading ? 'Loading categories...' : 'Select a category'}
                </option>

                {}

                {categories.filter((item) => item.type.toLowerCase() === filteredType.toLowerCase()).map((item) => (
                    <option key={item.id} value={item.id}>
                        {item.categoryName}
                    </option>
                ))}
                </select>
        </div>
        <div className="form-field">
    <label>&nbsp;</label>
    <button
      type="button"
      className="transactions-action-button"
      disabled={!filteredDuration || !filteredType || !filteredCategory}
      onClick={() => {
        console.log("Selected Filters:", {
          duration: filteredDuration,
          type: filteredType,
          category: filteredCategory,
        });
      }}
    >
      Get Data
    </button>
  </div>
      </div>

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

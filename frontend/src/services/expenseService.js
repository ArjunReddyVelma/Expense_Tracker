import api from "./api";

export const createExpense = async (expenseData) => {
  const response = await api.post("/api/expenses", expenseData);
  return response.data;
};

export const fetchExpensesByGroup = async (groupId) => {
  const response = await api.get(`/api/expenses/${groupId}`);
  return response.data;
};

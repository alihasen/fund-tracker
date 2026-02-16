import { Transaction, User } from '@/types';

export const formatCurrency = (amount: number): string => {
  return `₹${amount.toLocaleString('en-IN')}`;
};

export const formatDate = (dateString: string): string => {
  const date = new Date(dateString);
  return date.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  });
};

export const formatMonth = (monthString: string): string => {
  const [year, month] = monthString.split('-');
  const date = new Date(parseInt(year), parseInt(month) - 1);
  return date.toLocaleDateString('en-IN', {
    month: 'long',
    year: 'numeric'
  });
};

export const getUniqueMonths = (transactions: Transaction[]): string[] => {
  const months = new Set(transactions.map(t => t.month));
  return Array.from(months).sort().reverse();
};

export const calculateTotalByUser = (
  transactions: Transaction[],
  userId: string
): number => {
  return transactions
    .filter(t => t.userId === userId)
    .reduce((sum, t) => sum + t.amount, 0);
};

export const calculateTotalByMonth = (
  transactions: Transaction[],
  month: string
): number => {
  return transactions
    .filter(t => t.month === month)
    .reduce((sum, t) => sum + t.amount, 0);
};

export const calculateGrandTotal = (transactions: Transaction[]): number => {
  return transactions.reduce((sum, t) => sum + t.amount, 0);
};

export const getUserTransactions = (
  transactions: Transaction[],
  userId: string
): Transaction[] => {
  return transactions
    .filter(t => t.userId === userId)
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
};

export const getMonthTransactions = (
  transactions: Transaction[],
  month: string
): Transaction[] => {
  return transactions
    .filter(t => t.month === month)
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
};

export const getUserName = (users: User[], userId: string): string => {
  const user = users.find(u => u.id === userId);
  return user?.name || 'Unknown';
};

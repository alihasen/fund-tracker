export type Theme = 'boys' | 'girls';

export interface User {
  id: string;
  name: string;
  email?: string;
  phone?: string;
}

export interface Transaction {
  id: string;
  userId: string;
  amount: number;
  date: string;
  month: string; // Format: YYYY-MM
  notes?: string;
}

export interface Group {
  id: string;
  name: string;
  theme: Theme;
  users: User[];
  transactions: Transaction[];
  adminPassword: string;
}

export interface FilterOptions {
  view: 'all' | 'monthly' | 'people';
  selectedMonth?: string;
  selectedUserId?: string;
}

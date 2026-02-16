import { Group, User, Transaction } from '@/types';

// This simulates a database. In production, you'd use a real database.
// For Vercel deployment, you can use Vercel KV, PostgreSQL, or MongoDB
let groups: Group[] = [
  {
    id: 'boys-group',
    name: 'Boys Fund Collection',
    theme: 'boys',
    adminPassword: '$2a$10$YourHashedPasswordHere', // Default: "admin123"
    users: [
      { id: '1', name: 'Rahul', phone: '9876543210' },
      { id: '2', name: 'Amit', phone: '9876543211' },
      { id: '3', name: 'Vijay', phone: '9876543212' },
      { id: '4', name: 'Suresh', phone: '9876543213' },
      { id: '5', name: 'Manoj', phone: '9876543214' },
      { id: '6', name: 'Ravi', phone: '9876543215' },
      { id: '7', name: 'Anil', phone: '9876543216' },
      { id: '8', name: 'Kiran', phone: '9876543217' },
    ],
    transactions: [
      { id: 't1', userId: '1', amount: 1500, date: '2026-01-05', month: '2026-01', notes: 'January contribution' },
      { id: 't2', userId: '2', amount: 1500, date: '2026-01-06', month: '2026-01', notes: 'January contribution' },
      { id: 't3', userId: '3', amount: 1500, date: '2026-01-07', month: '2026-01', notes: 'January contribution' },
      { id: 't4', userId: '1', amount: 1500, date: '2026-02-05', month: '2026-02', notes: 'February contribution' },
      { id: 't5', userId: '2', amount: 1500, date: '2026-02-06', month: '2026-02', notes: 'February contribution' },
    ]
  },
  {
    id: 'girls-group',
    name: 'Girls Fund Collection',
    theme: 'girls',
    adminPassword: '$2a$10$YourHashedPasswordHere', // Default: "admin123"
    users: [
      { id: '1', name: 'Priya', phone: '9876543220' },
      { id: '2', name: 'Sneha', phone: '9876543221' },
      { id: '3', name: 'Anjali', phone: '9876543222' },
      { id: '4', name: 'Pooja', phone: '9876543223' },
      { id: '5', name: 'Kavita', phone: '9876543224' },
      { id: '6', name: 'Neha', phone: '9876543225' },
      { id: '7', name: 'Rina', phone: '9876543226' },
      { id: '8', name: 'Meera', phone: '9876543227' },
    ],
    transactions: []
  }
];

export const getGroup = (groupId: string): Group | undefined => {
  return groups.find(g => g.id === groupId);
};

export const getAllGroups = (): Group[] => {
  return groups;
};

export const addTransaction = (groupId: string, transaction: Omit<Transaction, 'id'>): Transaction | null => {
  const group = groups.find(g => g.id === groupId);
  if (!group) return null;

  const newTransaction: Transaction = {
    ...transaction,
    id: `t${Date.now()}${Math.random().toString(36).substr(2, 9)}`
  };

  group.transactions.push(newTransaction);
  return newTransaction;
};

export const deleteTransaction = (groupId: string, transactionId: string): boolean => {
  const group = groups.find(g => g.id === groupId);
  if (!group) return false;

  const initialLength = group.transactions.length;
  group.transactions = group.transactions.filter(t => t.id !== transactionId);
  return group.transactions.length < initialLength;
};

export const updateTransaction = (
  groupId: string,
  transactionId: string,
  updates: Partial<Transaction>
): Transaction | null => {
  const group = groups.find(g => g.id === groupId);
  if (!group) return null;

  const transaction = group.transactions.find(t => t.id === transactionId);
  if (!transaction) return null;

  Object.assign(transaction, updates);
  return transaction;
};

export const addUser = (groupId: string, user: Omit<User, 'id'>): User | null => {
  const group = groups.find(g => g.id === groupId);
  if (!group) return null;

  const newUser: User = {
    ...user,
    id: `u${Date.now()}${Math.random().toString(36).substr(2, 9)}`
  };

  group.users.push(newUser);
  return newUser;
};

export const updateUser = (
  groupId: string,
  userId: string,
  updates: Partial<User>
): User | null => {
  const group = groups.find(g => g.id === groupId);
  if (!group) return null;

  const user = group.users.find(u => u.id === userId);
  if (!user) return null;

  Object.assign(user, updates);
  return user;
};

export const deleteUser = (groupId: string, userId: string): boolean => {
  const group = groups.find(g => g.id === groupId);
  if (!group) return false;

  const initialLength = group.users.length;
  group.users = group.users.filter(u => u.id !== userId);
  
  // Also delete all transactions for this user
  group.transactions = group.transactions.filter(t => t.userId !== userId);
  
  return group.users.length < initialLength;
};

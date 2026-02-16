'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Group, Transaction, User, FilterOptions } from '@/types';
import { getGroup } from '@/lib/db';
import {
  formatCurrency,
  formatDate,
  formatMonth,
  getUniqueMonths,
  calculateTotalByUser,
  calculateTotalByMonth,
  calculateGrandTotal,
  getUserTransactions,
  getMonthTransactions,
  getUserName
} from '@/lib/utils';

export default function GroupPage() {
  const params = useParams();
  const router = useRouter();
  const groupId = params.groupId as string;
  
  const [group, setGroup] = useState<Group | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [showLogin, setShowLogin] = useState(false);
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [filter, setFilter] = useState<FilterOptions>({ view: 'all' });
  
  // Add transaction form
  const [showAddForm, setShowAddForm] = useState(false);
  const [formData, setFormData] = useState({
    userId: '',
    amount: '',
    date: new Date().toISOString().split('T')[0],
    notes: ''
  });

  useEffect(() => {
    const loadGroup = async () => {
      const groupData = await getGroup(groupId);
      if (!groupData) {
        router.push('/');
        return;
      }
      setGroup(groupData);

      // Check if already logged in
      const response = await fetch('/api/auth/verify');
      const data = await response.json();
      if (data.authenticated && data.groupId === groupId) {
        setIsAdmin(true);
      }
    };

    loadGroup();
  }, [groupId, router]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');

    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ groupId, password })
      });

      if (response.ok) {
        setIsAdmin(true);
        setShowLogin(false);
        setPassword('');
      } else {
        const data = await response.json();
        setLoginError(data.error || 'Login failed');
      }
    } catch (error) {
      setLoginError('An error occurred');
    }
  };

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    setIsAdmin(false);
  };

  const handleAddTransaction = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      const response = await fetch('/api/transactions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          groupId,
          ...formData,
          amount: parseFloat(formData.amount)
        })
      });

      if (response.ok) {
        // Reload group data from database
        const updatedGroup = await getGroup(groupId);
        setGroup(updatedGroup);
        setShowAddForm(false);
        setFormData({
          userId: '',
          amount: '',
          date: new Date().toISOString().split('T')[0],
          notes: ''
        });
      }
    } catch (error) {
      console.error('Error adding transaction:', error);
    }
  };

  const handleDeleteTransaction = async (transactionId: string) => {
    if (!confirm('Are you sure you want to delete this transaction?')) return;

    try {
      const response = await fetch(
        `/api/transactions?groupId=${groupId}&transactionId=${transactionId}`,
        { method: 'DELETE' }
      );

      if (response.ok) {
        const updatedGroup = await getGroup(groupId);
        setGroup(updatedGroup);
      }
    } catch (error) {
      console.error('Error deleting transaction:', error);
    }
  };

  if (!group) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-xl">Loading...</div>
      </div>
    );
  }

  const themeColor = group.theme === 'boys' ? 'blue' : 'pink';
  const bgGradient = group.theme === 'boys' 
    ? 'from-blue-50 to-blue-100' 
    : 'from-pink-50 to-pink-100';
  const primaryColor = group.theme === 'boys' ? 'blue-600' : 'pink-600';
  const hoverColor = group.theme === 'boys' ? 'blue-700' : 'pink-700';
  const lightColor = group.theme === 'boys' ? 'blue-100' : 'pink-100';

  const months = getUniqueMonths(group.transactions);
  
  let displayTransactions = group.transactions;
  if (filter.view === 'monthly' && filter.selectedMonth) {
    displayTransactions = getMonthTransactions(group.transactions, filter.selectedMonth);
  } else if (filter.view === 'people' && filter.selectedUserId) {
    displayTransactions = getUserTransactions(group.transactions, filter.selectedUserId);
  }

  const grandTotal = calculateGrandTotal(group.transactions);

  return (
    <div className={`min-h-screen bg-gradient-to-br ${bgGradient} p-4`}>
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="bg-white rounded-2xl shadow-lg p-6 mb-6">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold text-gray-800 mb-2">
                {group.name}
              </h1>
              <p className="text-gray-600">
                Total Members: {group.users.length} | Total Collected: {formatCurrency(grandTotal)}
              </p>
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => router.push('/')}
                className="px-4 py-2 bg-gray-200 hover:bg-gray-300 rounded-lg transition"
              >
                ← Back
              </button>
              {isAdmin ? (
                <button
                  onClick={handleLogout}
                  className={`px-4 py-2 bg-${themeColor}-600 hover:bg-${themeColor}-700 text-white rounded-lg transition`}
                  style={{
                    backgroundColor: group.theme === 'boys' ? '#2563eb' : '#db2777',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = group.theme === 'boys' ? '#1d4ed8' : '#be185d';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = group.theme === 'boys' ? '#2563eb' : '#db2777';
                  }}
                >
                  Logout
                </button>
              ) : (
                <button
                  onClick={() => setShowLogin(true)}
                  className={`px-4 py-2 bg-${themeColor}-600 hover:bg-${themeColor}-700 text-white rounded-lg transition`}
                  style={{
                    backgroundColor: group.theme === 'boys' ? '#2563eb' : '#db2777',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = group.theme === 'boys' ? '#1d4ed8' : '#be185d';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = group.theme === 'boys' ? '#2563eb' : '#db2777';
                  }}
                >
                  Admin Login
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Login Modal */}
        {showLogin && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl p-8 max-w-md w-full">
              <h2 className="text-2xl font-bold mb-4">Admin Login</h2>
              <form onSubmit={handleLogin}>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter password"
                  className="w-full px-4 py-2 border rounded-lg mb-4 focus:outline-none focus:ring-2"
                  style={{
                    focusRingColor: group.theme === 'boys' ? '#2563eb' : '#db2777',
                  }}
                />
                {loginError && (
                  <p className="text-red-600 text-sm mb-4">{loginError}</p>
                )}
                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setShowLogin(false);
                      setLoginError('');
                      setPassword('');
                    }}
                    className="flex-1 px-4 py-2 bg-gray-200 hover:bg-gray-300 rounded-lg transition"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex-1 px-4 py-2 text-white rounded-lg transition"
                    style={{
                      backgroundColor: group.theme === 'boys' ? '#2563eb' : '#db2777',
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.backgroundColor = group.theme === 'boys' ? '#1d4ed8' : '#be185d';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.backgroundColor = group.theme === 'boys' ? '#2563eb' : '#db2777';
                    }}
                  >
                    Login
                  </button>
                </div>
              </form>
              <p className="text-sm text-gray-500 mt-4 text-center">
                Default password: admin123
              </p>
            </div>
          </div>
        )}

        {/* Filters */}
        <div className="bg-white rounded-2xl shadow-lg p-6 mb-6">
          <h2 className="text-xl font-bold mb-4">Filters</h2>
          <div className="flex flex-wrap gap-4">
            <button
              onClick={() => setFilter({ view: 'all' })}
              className={`px-4 py-2 rounded-lg transition ${
                filter.view === 'all'
                  ? 'text-white'
                  : 'bg-gray-200 hover:bg-gray-300'
              }`}
              style={{
                backgroundColor: filter.view === 'all' 
                  ? (group.theme === 'boys' ? '#2563eb' : '#db2777')
                  : undefined
              }}
            >
              All Transactions
            </button>
            
            <select
              onChange={(e) => setFilter({
                view: 'monthly',
                selectedMonth: e.target.value
              })}
              value={filter.view === 'monthly' ? filter.selectedMonth : ''}
              className="px-4 py-2 border rounded-lg focus:outline-none focus:ring-2"
            >
              <option value="">Filter by Month</option>
              {months.map((month) => (
                <option key={month} value={month}>
                  {formatMonth(month)}
                </option>
              ))}
            </select>

            <select
              onChange={(e) => setFilter({
                view: 'people',
                selectedUserId: e.target.value
              })}
              value={filter.view === 'people' ? filter.selectedUserId : ''}
              className="px-4 py-2 border rounded-lg focus:outline-none focus:ring-2"
            >
              <option value="">Filter by Person</option>
              {group.users.map((user) => (
                <option key={user.id} value={user.id}>
                  {user.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid md:grid-cols-3 gap-6 mb-6">
          {group.users.map((user) => {
            const total = calculateTotalByUser(group.transactions, user.id);
            return (
              <div key={user.id} className="bg-white rounded-xl shadow p-6">
                <h3 className="font-semibold text-gray-700 mb-2">{user.name}</h3>
                <p className="text-2xl font-bold" style={{
                  color: group.theme === 'boys' ? '#2563eb' : '#db2777'
                }}>
                  {formatCurrency(total)}
                </p>
                <p className="text-sm text-gray-500 mt-1">
                  {group.transactions.filter(t => t.userId === user.id).length} transactions
                </p>
              </div>
            );
          })}
        </div>

        {/* Add Transaction Button (Admin Only) */}
        {isAdmin && (
          <div className="mb-6">
            <button
              onClick={() => setShowAddForm(!showAddForm)}
              className="px-6 py-3 text-white rounded-lg font-semibold transition shadow-lg"
              style={{
                backgroundColor: group.theme === 'boys' ? '#2563eb' : '#db2777',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = group.theme === 'boys' ? '#1d4ed8' : '#be185d';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = group.theme === 'boys' ? '#2563eb' : '#db2777';
              }}
            >
              + Add Transaction
            </button>
          </div>
        )}

        {/* Add Transaction Form */}
        {showAddForm && isAdmin && (
          <div className="bg-white rounded-2xl shadow-lg p-6 mb-6">
            <h2 className="text-xl font-bold mb-4">Add New Transaction</h2>
            <form onSubmit={handleAddTransaction} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">Person</label>
                <select
                  value={formData.userId}
                  onChange={(e) => setFormData({ ...formData, userId: e.target.value })}
                  className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2"
                  required
                >
                  <option value="">Select a person</option>
                  {group.users.map((user) => (
                    <option key={user.id} value={user.id}>
                      {user.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Amount (₹)</label>
                <input
                  type="number"
                  value={formData.amount}
                  onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                  className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2"
                  placeholder="1500"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Date</label>
                <input
                  type="date"
                  value={formData.date}
                  onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                  className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Notes (Optional)</label>
                <input
                  type="text"
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2"
                  placeholder="February contribution"
                />
              </div>

              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => setShowAddForm(false)}
                  className="flex-1 px-4 py-2 bg-gray-200 hover:bg-gray-300 rounded-lg transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 px-4 py-2 text-white rounded-lg transition"
                  style={{
                    backgroundColor: group.theme === 'boys' ? '#2563eb' : '#db2777',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = group.theme === 'boys' ? '#1d4ed8' : '#be185d';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = group.theme === 'boys' ? '#2563eb' : '#db2777';
                  }}
                >
                  Add Transaction
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Transactions List */}
        <div className="bg-white rounded-2xl shadow-lg p-6">
          <h2 className="text-xl font-bold mb-4">
            Transactions
            {filter.view === 'monthly' && filter.selectedMonth && (
              <span className="text-base font-normal text-gray-600 ml-2">
                - {formatMonth(filter.selectedMonth)}
              </span>
            )}
            {filter.view === 'people' && filter.selectedUserId && (
              <span className="text-base font-normal text-gray-600 ml-2">
                - {getUserName(group.users, filter.selectedUserId)}
              </span>
            )}
          </h2>

          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b">
                  <th className="text-left py-3 px-4">Date</th>
                  <th className="text-left py-3 px-4">Person</th>
                  <th className="text-left py-3 px-4">Amount</th>
                  <th className="text-left py-3 px-4">Notes</th>
                  {isAdmin && <th className="text-left py-3 px-4">Actions</th>}
                </tr>
              </thead>
              <tbody>
                {displayTransactions.length === 0 ? (
                  <tr>
                    <td colSpan={isAdmin ? 5 : 4} className="text-center py-8 text-gray-500">
                      No transactions found
                    </td>
                  </tr>
                ) : (
                  displayTransactions
                    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
                    .map((transaction) => (
                      <tr key={transaction.id} className="border-b hover:bg-gray-50">
                        <td className="py-3 px-4">{formatDate(transaction.date)}</td>
                        <td className="py-3 px-4 font-medium">
                          {getUserName(group.users, transaction.userId)}
                        </td>
                        <td className="py-3 px-4 font-semibold" style={{
                          color: group.theme === 'boys' ? '#2563eb' : '#db2777'
                        }}>
                          {formatCurrency(transaction.amount)}
                        </td>
                        <td className="py-3 px-4 text-gray-600">
                          {transaction.notes || '-'}
                        </td>
                        {isAdmin && (
                          <td className="py-3 px-4">
                            <button
                              onClick={() => handleDeleteTransaction(transaction.id)}
                              className="text-red-600 hover:text-red-800 text-sm"
                            >
                              Delete
                            </button>
                          </td>
                        )}
                      </tr>
                    ))
                )}
              </tbody>
            </table>
          </div>

          <div className="mt-6 pt-6 border-t">
            <div className="flex justify-between items-center">
              <span className="text-lg font-semibold">Total:</span>
              <span className="text-2xl font-bold" style={{
                color: group.theme === 'boys' ? '#2563eb' : '#db2777'
              }}>
                {formatCurrency(
                  filter.view === 'monthly' && filter.selectedMonth
                    ? calculateTotalByMonth(group.transactions, filter.selectedMonth)
                    : filter.view === 'people' && filter.selectedUserId
                    ? calculateTotalByUser(group.transactions, filter.selectedUserId)
                    : grandTotal
                )}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

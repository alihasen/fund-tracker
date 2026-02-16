import { sql } from '@vercel/postgres';
import { Group, User, Transaction } from '@/types';

// Database connection wrapper with error handling
async function query<T>(queryText: string, params: any[] = []): Promise<T[]> {
  try {
    const result = await sql.query(queryText, params);
    return result.rows as T[];
  } catch (error) {
    console.error('Database query error:', error);
    throw error;
  }
}

// Get a single group with its users and transactions
export async function getGroup(groupId: string): Promise<Group | null> {
  try {
    // Get group info
    const groups = await query<any>(
      'SELECT * FROM groups WHERE id = $1',
      [groupId]
    );

    if (groups.length === 0) return null;

    const group = groups[0];

    // Get users for this group
    const users = await query<any>(
      'SELECT * FROM users WHERE group_id = $1 ORDER BY id',
      [groupId]
    );

    // Get transactions for this group
    const transactions = await query<any>(
      'SELECT * FROM transactions WHERE group_id = $1 ORDER BY date DESC',
      [groupId]
    );

    return {
      id: group.id,
      name: group.name,
      theme: group.theme,
      adminPassword: group.admin_password,
      users: users.map(u => ({
        id: u.id.toString(),
        name: u.name,
        phone: u.phone,
        email: u.email
      })),
      transactions: transactions.map(t => ({
        id: t.id.toString(),
        userId: t.user_id.toString(),
        amount: parseFloat(t.amount),
        date: t.date.toISOString().split('T')[0],
        month: t.month,
        notes: t.notes
      }))
    };
  } catch (error) {
    console.error('Error getting group:', error);
    return null;
  }
}

// Get all groups (for homepage)
export async function getAllGroups(): Promise<Group[]> {
  try {
    const groups = await query<any>('SELECT * FROM groups ORDER BY id');
    
    const groupsWithData = await Promise.all(
      groups.map(async (g) => {
        const group = await getGroup(g.id);
        return group!;
      })
    );

    return groupsWithData.filter(g => g !== null);
  } catch (error) {
    console.error('Error getting all groups:', error);
    return [];
  }
}

// Add a new transaction
export async function addTransaction(
  groupId: string,
  transaction: Omit<Transaction, 'id'>
): Promise<Transaction | null> {
  try {
    const result = await query<any>(
      `INSERT INTO transactions (group_id, user_id, amount, date, month, notes)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING *`,
      [
        groupId,
        parseInt(transaction.userId),
        transaction.amount,
        transaction.date,
        transaction.month,
        transaction.notes || null
      ]
    );

    if (result.length === 0) return null;

    const t = result[0];
    return {
      id: t.id.toString(),
      userId: t.user_id.toString(),
      amount: parseFloat(t.amount),
      date: t.date.toISOString().split('T')[0],
      month: t.month,
      notes: t.notes
    };
  } catch (error) {
    console.error('Error adding transaction:', error);
    return null;
  }
}

// Delete a transaction
export async function deleteTransaction(
  groupId: string,
  transactionId: string
): Promise<boolean> {
  try {
    const result = await query(
      'DELETE FROM transactions WHERE id = $1 AND group_id = $2',
      [parseInt(transactionId), groupId]
    );

    return true;
  } catch (error) {
    console.error('Error deleting transaction:', error);
    return false;
  }
}

// Update a transaction
export async function updateTransaction(
  groupId: string,
  transactionId: string,
  updates: Partial<Transaction>
): Promise<Transaction | null> {
  try {
    // Build dynamic update query
    const setClauses: string[] = [];
    const values: any[] = [];
    let paramCount = 1;

    if (updates.userId !== undefined) {
      setClauses.push(`user_id = $${paramCount++}`);
      values.push(parseInt(updates.userId));
    }
    if (updates.amount !== undefined) {
      setClauses.push(`amount = $${paramCount++}`);
      values.push(updates.amount);
    }
    if (updates.date !== undefined) {
      setClauses.push(`date = $${paramCount++}`);
      values.push(updates.date);
    }
    if (updates.month !== undefined) {
      setClauses.push(`month = $${paramCount++}`);
      values.push(updates.month);
    }
    if (updates.notes !== undefined) {
      setClauses.push(`notes = $${paramCount++}`);
      values.push(updates.notes || null);
    }

    if (setClauses.length === 0) return null;

    values.push(parseInt(transactionId), groupId);

    const result = await query<any>(
      `UPDATE transactions 
       SET ${setClauses.join(', ')}
       WHERE id = $${paramCount++} AND group_id = $${paramCount}
       RETURNING *`,
      values
    );

    if (result.length === 0) return null;

    const t = result[0];
    return {
      id: t.id.toString(),
      userId: t.user_id.toString(),
      amount: parseFloat(t.amount),
      date: t.date.toISOString().split('T')[0],
      month: t.month,
      notes: t.notes
    };
  } catch (error) {
    console.error('Error updating transaction:', error);
    return null;
  }
}

// Add a new user
export async function addUser(
  groupId: string,
  user: Omit<User, 'id'>
): Promise<User | null> {
  try {
    const result = await query<any>(
      `INSERT INTO users (group_id, name, phone, email)
       VALUES ($1, $2, $3, $4)
       RETURNING *`,
      [groupId, user.name, user.phone || null, user.email || null]
    );

    if (result.length === 0) return null;

    const u = result[0];
    return {
      id: u.id.toString(),
      name: u.name,
      phone: u.phone,
      email: u.email
    };
  } catch (error) {
    console.error('Error adding user:', error);
    return null;
  }
}

// Update a user
export async function updateUser(
  groupId: string,
  userId: string,
  updates: Partial<User>
): Promise<User | null> {
  try {
    const setClauses: string[] = [];
    const values: any[] = [];
    let paramCount = 1;

    if (updates.name !== undefined) {
      setClauses.push(`name = $${paramCount++}`);
      values.push(updates.name);
    }
    if (updates.phone !== undefined) {
      setClauses.push(`phone = $${paramCount++}`);
      values.push(updates.phone || null);
    }
    if (updates.email !== undefined) {
      setClauses.push(`email = $${paramCount++}`);
      values.push(updates.email || null);
    }

    if (setClauses.length === 0) return null;

    values.push(parseInt(userId), groupId);

    const result = await query<any>(
      `UPDATE users 
       SET ${setClauses.join(', ')}
       WHERE id = $${paramCount++} AND group_id = $${paramCount}
       RETURNING *`,
      values
    );

    if (result.length === 0) return null;

    const u = result[0];
    return {
      id: u.id.toString(),
      name: u.name,
      phone: u.phone,
      email: u.email
    };
  } catch (error) {
    console.error('Error updating user:', error);
    return null;
  }
}

// Delete a user (and all their transactions)
export async function deleteUser(
  groupId: string,
  userId: string
): Promise<boolean> {
  try {
    // Foreign key constraint will automatically delete related transactions
    const result = await query(
      'DELETE FROM users WHERE id = $1 AND group_id = $2',
      [parseInt(userId), groupId]
    );

    return true;
  } catch (error) {
    console.error('Error deleting user:', error);
    return false;
  }
}

// Initialize database with schema (for first-time setup)
export async function initializeDatabase(): Promise<boolean> {
  try {
    // This function is just for reference
    // You should run schema.sql manually or use Vercel's database interface
    console.log('Please run schema.sql to initialize the database');
    return true;
  } catch (error) {
    console.error('Error initializing database:', error);
    return false;
  }
}

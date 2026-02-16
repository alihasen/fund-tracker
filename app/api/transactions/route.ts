import { NextRequest, NextResponse } from 'next/server';
import { addTransaction, deleteTransaction, updateTransaction } from '@/lib/db';
import { verifyToken } from '@/lib/auth';
import { cookies } from 'next/headers';

async function checkAuth(request: NextRequest, requiredGroupId?: string) {
  const cookieStore = await cookies();
  const token = cookieStore.get('auth-token')?.value;

  if (!token) {
    return { authenticated: false, groupId: null };
  }

  const payload = await verifyToken(token);
  if (!payload) {
    return { authenticated: false, groupId: null };
  }

  if (requiredGroupId && payload.groupId !== requiredGroupId) {
    return { authenticated: false, groupId: null };
  }

  return { authenticated: true, groupId: payload.groupId };
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { groupId, userId, amount, date, notes } = body;

    const auth = await checkAuth(request, groupId);
    if (!auth.authenticated) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    if (!userId || !amount || !date) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    const transactionDate = new Date(date);
    const month = `${transactionDate.getFullYear()}-${String(transactionDate.getMonth() + 1).padStart(2, '0')}`;

    const transaction = await addTransaction(groupId, {
      userId,
      amount: parseFloat(amount),
      date,
      month,
      notes
    });

    if (!transaction) {
      return NextResponse.json(
        { error: 'Failed to add transaction' },
        { status: 500 }
      );
    }

    return NextResponse.json({ success: true, transaction });
  } catch (error) {
    console.error('Add transaction error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const groupId = searchParams.get('groupId');
    const transactionId = searchParams.get('transactionId');

    if (!groupId || !transactionId) {
      return NextResponse.json(
        { error: 'Missing required parameters' },
        { status: 400 }
      );
    }

    const auth = await checkAuth(request, groupId);
    if (!auth.authenticated) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const success = await deleteTransaction(groupId, transactionId);
    if (!success) {
      return NextResponse.json(
        { error: 'Transaction not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Delete transaction error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const body = await request.json();
    const { groupId, transactionId, updates } = body;

    if (!groupId || !transactionId) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    const auth = await checkAuth(request, groupId);
    if (!auth.authenticated) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    // Update month if date is changed
    if (updates.date) {
      const transactionDate = new Date(updates.date);
      updates.month = `${transactionDate.getFullYear()}-${String(transactionDate.getMonth() + 1).padStart(2, '0')}`;
    }

    const transaction = await updateTransaction(groupId, transactionId, updates);
    if (!transaction) {
      return NextResponse.json(
        { error: 'Transaction not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, transaction });
  } catch (error) {
    console.error('Update transaction error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

-- Fund Tracker Database Schema for Vercel Postgres

-- Groups table
CREATE TABLE IF NOT EXISTS groups (
    id VARCHAR(255) PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    theme VARCHAR(10) NOT NULL CHECK (theme IN ('boys', 'girls')),
    admin_password TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Users table
CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    group_id VARCHAR(255) NOT NULL REFERENCES groups(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    phone VARCHAR(20),
    email VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Transactions table
CREATE TABLE IF NOT EXISTS transactions (
    id SERIAL PRIMARY KEY,
    group_id VARCHAR(255) NOT NULL REFERENCES groups(id) ON DELETE CASCADE,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    amount DECIMAL(10, 2) NOT NULL,
    date DATE NOT NULL,
    month VARCHAR(7) NOT NULL, -- Format: YYYY-MM
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_users_group_id ON users(group_id);
CREATE INDEX IF NOT EXISTS idx_transactions_group_id ON transactions(group_id);
CREATE INDEX IF NOT EXISTS idx_transactions_user_id ON transactions(user_id);
CREATE INDEX IF NOT EXISTS idx_transactions_month ON transactions(month);
CREATE INDEX IF NOT EXISTS idx_transactions_date ON transactions(date);

-- Insert default groups
INSERT INTO groups (id, name, theme, admin_password) 
VALUES 
    ('boys-group', 'Boys Fund Collection', 'boys', '$2a$10$rKZRzIkYw7pYLWJQhZ4.HuJxGN8CqPq8cGhLXJ5FqKpQj5XqJdYQa'),
    ('girls-group', 'Girls Fund Collection', 'girls', '$2a$10$rKZRzIkYw7pYLWJQhZ4.HuJxGN8CqPq8cGhLXJ5FqKpQj5XqJdYQa')
ON CONFLICT (id) DO NOTHING;

-- Insert sample users for boys group
INSERT INTO users (group_id, name, phone) VALUES
    ('boys-group', 'Rahul', '9876543210'),
    ('boys-group', 'Amit', '9876543211'),
    ('boys-group', 'Vijay', '9876543212'),
    ('boys-group', 'Suresh', '9876543213'),
    ('boys-group', 'Manoj', '9876543214'),
    ('boys-group', 'Ravi', '9876543215'),
    ('boys-group', 'Anil', '9876543216'),
    ('boys-group', 'Kiran', '9876543217')
ON CONFLICT DO NOTHING;

-- Insert sample users for girls group
INSERT INTO users (group_id, name, phone) VALUES
    ('girls-group', 'Priya', '9876543220'),
    ('girls-group', 'Sneha', '9876543221'),
    ('girls-group', 'Anjali', '9876543222'),
    ('girls-group', 'Pooja', '9876543223'),
    ('girls-group', 'Kavita', '9876543224'),
    ('girls-group', 'Neha', '9876543225'),
    ('girls-group', 'Rina', '9876543226'),
    ('girls-group', 'Meera', '9876543227')
ON CONFLICT DO NOTHING;

-- Insert sample transactions (optional - remove if you want to start fresh)
INSERT INTO transactions (group_id, user_id, amount, date, month, notes) 
SELECT 
    'boys-group',
    u.id,
    1500.00,
    '2026-01-05',
    '2026-01',
    'January contribution'
FROM users u
WHERE u.group_id = 'boys-group' AND u.name IN ('Rahul', 'Amit', 'Vijay')
ON CONFLICT DO NOTHING;

INSERT INTO transactions (group_id, user_id, amount, date, month, notes) 
SELECT 
    'boys-group',
    u.id,
    1500.00,
    '2026-02-05',
    '2026-02',
    'February contribution'
FROM users u
WHERE u.group_id = 'boys-group' AND u.name IN ('Rahul', 'Amit')
ON CONFLICT DO NOTHING;

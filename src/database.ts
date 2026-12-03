import * as SQLite from 'expo-sqlite';

export type Expense = { id: number; amount: string; date: string; description: string | null };
export type ExpenseInput = Omit<Expense, 'id'> & { tagIds?: string[] };
export type Tag = { id: string; name: string };

export function validateExpense(expense: ExpenseInput): string | null {
  if (!/^\d+(?:\.\d{1,2})?$/.test(expense.amount) || !/[1-9]/.test(expense.amount)) {
    return 'Enter an amount greater than zero with up to two decimal places.';
  }
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(expense.date);
  if (!match) return 'Enter a valid date.';
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(0);
  date.setUTCHours(0, 0, 0, 0);
  date.setUTCFullYear(year, month - 1, day);
  if (date.getUTCFullYear() !== year || date.getUTCMonth() !== month - 1 || date.getUTCDate() !== day) {
    return 'Enter a valid date.';
  }
  return null;
}

export async function openDatabase() {
  const db = await SQLite.openDatabaseAsync('savingsail.db');
  await db.execAsync(`CREATE TABLE IF NOT EXISTS expenses (
    id INTEGER PRIMARY KEY NOT NULL,
    amount TEXT NOT NULL,
    date TEXT NOT NULL,
    description TEXT
  );
  CREATE TABLE IF NOT EXISTS tags (
    id TEXT PRIMARY KEY NOT NULL,
    name TEXT NOT NULL
  );
  CREATE TABLE IF NOT EXISTS expense_tags (
    expense_id INTEGER NOT NULL REFERENCES expenses(id),
    tag_id TEXT NOT NULL REFERENCES tags(id),
    PRIMARY KEY (expense_id, tag_id)
  );`);
  return db;
}

export async function readTags(db: SQLite.SQLiteDatabase): Promise<Tag[]> {
  return db.getAllAsync<Tag>('SELECT id, name FROM tags ORDER BY name');
}

export async function readExpenses(db: SQLite.SQLiteDatabase, month: string) {
  const expenses = await db.getAllAsync<Expense>(
    'SELECT id, amount, date, description FROM expenses WHERE date >= ? AND date < ? ORDER BY date DESC, id DESC',
    `${month}-01`, `${month}-32`
  );
  const total = await db.getFirstAsync<{ count: number }>('SELECT COUNT(*) AS count FROM expenses');
  return { expenses, hasAny: (total?.count ?? 0) > 0 };
}

export async function saveExpenses(db: SQLite.SQLiteDatabase, expenses: ExpenseInput[]) {
  if (expenses.length === 0) throw new Error('Add at least one expense.');
  for (const expense of expenses) {
    const error = validateExpense(expense);
    if (error) throw new Error(error);
  }
  await db.withExclusiveTransactionAsync(async transaction => {
    for (const expense of expenses) {
      const result = await transaction.runAsync(
        'INSERT INTO expenses (amount, date, description) VALUES (?, ?, ?)',
        expense.amount, expense.date, expense.description
      );
      for (const tagId of new Set(expense.tagIds ?? [])) {
        const tag = await transaction.getFirstAsync<Tag>('SELECT id, name FROM tags WHERE id = ?', tagId);
        if (!tag) throw new Error('A selected tag no longer exists.');
        await transaction.runAsync('INSERT INTO expense_tags (expense_id, tag_id) VALUES (?, ?)', result.lastInsertRowId, tagId);
      }
    }
  });
}

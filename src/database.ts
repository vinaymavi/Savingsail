import * as SQLite from 'expo-sqlite';

export type Expense = { id: number; amount: string; date: string; description: string | null };

export async function openDatabase() {
  const db = await SQLite.openDatabaseAsync('savingsail.db');
  await db.execAsync(`CREATE TABLE IF NOT EXISTS expenses (
    id INTEGER PRIMARY KEY NOT NULL,
    amount TEXT NOT NULL,
    date TEXT NOT NULL,
    description TEXT
  );`);
  return db;
}

export async function readExpenses(db: SQLite.SQLiteDatabase, month: string) {
  const expenses = await db.getAllAsync<Expense>(
    'SELECT id, amount, date, description FROM expenses WHERE date >= ? AND date < ? ORDER BY date DESC, id DESC',
    `${month}-01`, `${month}-32`
  );
  const total = await db.getFirstAsync<{ count: number }>('SELECT COUNT(*) AS count FROM expenses');
  return { expenses, hasAny: (total?.count ?? 0) > 0 };
}

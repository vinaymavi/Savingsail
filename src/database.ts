import * as SQLite from 'expo-sqlite';
import { defaultTags } from './defaultTags';
import { seedInitialSettings } from './settings';
import { initializeBackupConfiguration } from './backupConfiguration';

export type Expense = {
  id: number;
  amount: string;
  date: string;
  description: string | null;
  tags: Tag[];
};
export type ExpenseInput = Omit<Expense, 'id' | 'tags'> & { tagIds?: string[] };
export type Tag = { id: string; name: string; icon?: string | null; color?: string | null };

const maxAmountInPaise = BigInt('9223372036854775807');

function amountToPaise(amount: string): bigint {
  const [whole, fraction = ''] = amount.split('.');
  return BigInt(whole) * BigInt(100) + BigInt(fraction.padEnd(2, '0'));
}

export function validateExpense(expense: ExpenseInput): string | null {
  if (
    !/^\d+(?:\.\d{1,2})?$/.test(expense.amount) ||
    !/[1-9]/.test(expense.amount)
  ) {
    return 'Enter an amount greater than zero with up to two decimal places.';
  }
  if (amountToPaise(expense.amount) > maxAmountInPaise) {
    return 'Amount exceeds the database limit.';
  }
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(expense.date);
  if (!match) return 'Enter a valid date.';
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(0);
  date.setUTCHours(0, 0, 0, 0);
  date.setUTCFullYear(year, month - 1, day);
  if (
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() !== month - 1 ||
    date.getUTCDate() !== day
  ) {
    return 'Enter a valid date.';
  }
  return null;
}

export async function openDatabase() {
  return SQLite.openDatabaseAsync('savingsail.db');
}

export async function openDeveloperTestDatabase() {
  if (!__DEV__) {
    throw new Error('Developer test data is only available in development.');
  }
  const database = await SQLite.openDatabaseAsync('savingsail-test-data.db');
  await initializeDatabase(database);
  return database;
}

export async function initializeDatabase(db: SQLite.SQLiteDatabase) {
  await db.execAsync(`CREATE TABLE IF NOT EXISTS expenses (
    id INTEGER PRIMARY KEY NOT NULL,
    amount INTEGER NOT NULL,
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
  );
  CREATE TABLE IF NOT EXISTS app_settings (
    key TEXT PRIMARY KEY NOT NULL,
    value INTEGER NOT NULL CHECK (value IN (0, 1))
  );
  CREATE TABLE IF NOT EXISTS recurring_rules (
    id INTEGER PRIMARY KEY NOT NULL,
    amount INTEGER NOT NULL,
    description TEXT,
    frequency TEXT NOT NULL CHECK (frequency IN ('weekly', '2weeks', '3weeks', 'monthly', '2months', '3months', '6months', 'yearly')),
    active INTEGER NOT NULL DEFAULT 1,
    next_date TEXT NOT NULL
  );
  CREATE TABLE IF NOT EXISTS recurring_tags (
    rule_id INTEGER NOT NULL REFERENCES recurring_rules(id),
    tag_id TEXT NOT NULL REFERENCES tags(id),
    PRIMARY KEY (rule_id, tag_id)
  );
  CREATE TABLE IF NOT EXISTS recurring_occurrences (
    rule_id INTEGER NOT NULL REFERENCES recurring_rules(id),
    occurrence_date TEXT NOT NULL,
    expense_id INTEGER,
    PRIMARY KEY (rule_id, occurrence_date)
  );`);

  const columns = await db.getAllAsync<{ name: string; type: string }>('PRAGMA table_info(expenses)');
  const amountColumn = columns.find((column) => column.name === 'amount');
  if (amountColumn?.type.toUpperCase() !== 'INTEGER') {
    throw new Error('The existing database uses an older amount format.');
  }

  await db.execAsync('CREATE INDEX IF NOT EXISTS expenses_date_idx ON expenses(date)');

  await db.withExclusiveTransactionAsync(async (transaction) => {
    if (!db.databasePath.endsWith('/savingsail-test-data.db')) {
      await initializeBackupConfiguration(transaction);
    }
    const tagColumns = await transaction.getAllAsync<{ name: string }>('PRAGMA table_info(tags)');
    if (!tagColumns.some((column) => column.name === 'icon')) {
      await transaction.execAsync('ALTER TABLE tags ADD COLUMN icon TEXT');
    }
    if (!tagColumns.some((column) => column.name === 'color')) {
      await transaction.execAsync('ALTER TABLE tags ADD COLUMN color TEXT');
    }
    await transaction.execAsync('CREATE TABLE IF NOT EXISTS app_migrations (name TEXT PRIMARY KEY NOT NULL)');
    const settingsSeeded = await transaction.getFirstAsync<{ name: string }>(
      'SELECT name FROM app_migrations WHERE name = ?', 'app-settings-v1',
    );
    if (!settingsSeeded) {
      await seedInitialSettings(transaction);
      await transaction.runAsync('INSERT INTO app_migrations (name) VALUES (?)', 'app-settings-v1');
    }
    const backupNotificationsSeeded = await transaction.getFirstAsync<{ name: string }>(
      'SELECT name FROM app_migrations WHERE name = ?', 'backup-notifications-v1',
    );
    if (!backupNotificationsSeeded) {
      await transaction.runAsync('INSERT OR IGNORE INTO app_settings (key, value) VALUES (?, ?)', 'backupNotificationsEnabled', 0);
      await transaction.runAsync('INSERT INTO app_migrations (name) VALUES (?)', 'backup-notifications-v1');
    }

    const seeded = await transaction.getFirstAsync<{ name: string }>(
      'SELECT name FROM app_migrations WHERE name = ?', 'default-tags-v1',
    );
    if (!seeded) {
      for (const tag of defaultTags) {
        const existing = await transaction.getFirstAsync<{ id: string }>(
          'SELECT id FROM tags WHERE name = ? COLLATE NOCASE', tag.name,
        );
        if (existing) {
          await transaction.runAsync('UPDATE tags SET icon = COALESCE(icon, ?), color = COALESCE(color, ?) WHERE id = ?', tag.icon, tag.color, existing.id);
        } else {
          await transaction.runAsync('INSERT OR IGNORE INTO tags (id, name, icon, color) VALUES (?, ?, ?, ?)', tag.id, tag.name, tag.icon, tag.color);
        }
      }
      await transaction.runAsync('INSERT INTO app_migrations (name) VALUES (?)', 'default-tags-v1');
    }

    const expandedDefaults = await transaction.getFirstAsync<{ name: string }>(
      'SELECT name FROM app_migrations WHERE name = ?', 'default-tags-v2',
    );
    if (!expandedDefaults) {
      if (!db.databasePath.endsWith('/savingsail-test-data.db')) {
        await transaction.runAsync(
          `UPDATE tags SET name = ? WHERE id = ? AND name = ? COLLATE NOCASE
           AND NOT EXISTS (SELECT 1 FROM tags WHERE name = ? COLLATE NOCASE)`,
          'Dining & Drinks', 'default-dining', 'Dining', 'Dining & Drinks',
        );
        for (const tag of defaultTags) {
          await transaction.runAsync(
            `INSERT OR IGNORE INTO tags (id, name, icon, color)
             SELECT ?, ?, ?, ? WHERE NOT EXISTS (SELECT 1 FROM tags WHERE name = ? COLLATE NOCASE)`,
            tag.id, tag.name, tag.icon, tag.color, tag.name,
          );
        }
      }
      await transaction.runAsync('INSERT INTO app_migrations (name) VALUES (?)', 'default-tags-v2');
    }
  });
}

export async function readTags(db: SQLite.SQLiteDatabase): Promise<Tag[]> {
  return db.getAllAsync<Tag>('SELECT id, name, icon, color FROM tags ORDER BY name');
}

export async function createTag(db: SQLite.SQLiteDatabase, tag: Tag): Promise<void> {
  const name = tag.name.trim();
  if (!name) {
    throw new Error('Enter a tag name.');
  }

  await db.withExclusiveTransactionAsync(async (transaction) => {
    const existingTags = await transaction.getAllAsync<{ name: string }>('SELECT name FROM tags');
    const normalizedName = name.toLocaleLowerCase();
    if (existingTags.some((existing) => existing.name.trim().toLocaleLowerCase() === normalizedName)) {
      throw new Error('A tag with this name already exists.');
    }

    await transaction.runAsync(
      'INSERT INTO tags (id, name, icon, color) VALUES (?, ?, ?, ?)',
      tag.id,
      name,
      tag.icon ?? null,
      tag.color ?? null,
    );
  });
}

export async function updateTag(db: SQLite.SQLiteDatabase, tag: Tag): Promise<void> {
  const name = tag.name.trim();
  if (!name) throw new Error('Enter a tag name.');

  await db.withExclusiveTransactionAsync(async (transaction) => {
    const existingTags = await transaction.getAllAsync<{ id: string; name: string }>(
      'SELECT id, name FROM tags',
    );
    if (existingTags.some((existing) =>
      existing.id !== tag.id && existing.name.trim().toLocaleLowerCase() === name.toLocaleLowerCase()
    )) {
      throw new Error('A tag with this name already exists.');
    }
    const result = await transaction.runAsync(
      'UPDATE tags SET name = ?, icon = ?, color = ? WHERE id = ?',
      name, tag.icon ?? null, tag.color ?? null, tag.id,
    );
    if (!result.changes) throw new Error('This tag no longer exists.');
  });
}

export async function readExpenses(db: SQLite.SQLiteDatabase, month: string) {
  const rows = await db.getAllAsync<{
    id: number;
    amount: string;
    date: string;
    description: string | null;
    tagId: string | null;
    tagName: string | null;
    tagIcon: string | null;
    tagColor: string | null;
  }>(
    `SELECT e.id, CAST(e.amount AS TEXT) AS amount, e.date, e.description, t.id AS tagId, t.name AS tagName, t.icon AS tagIcon, t.color AS tagColor
     FROM expenses e
     LEFT JOIN expense_tags et ON et.expense_id = e.id
     LEFT JOIN tags t ON t.id = et.tag_id
     WHERE e.date >= ? AND e.date < ?
     ORDER BY e.date DESC, e.id DESC, t.name, t.id`,
    `${month}-01`,
    `${month}-32`,
  );
  const expenses: Expense[] = [];
  for (const row of rows) {
    let expense = expenses[expenses.length - 1];
    if (!expense || expense.id !== row.id) {
      const paise = BigInt(row.amount);
      expense = {
        id: row.id,
        amount: `${paise / BigInt(100)}.${String(paise % BigInt(100)).padStart(2, '0')}`,
        date: row.date,
        description: row.description,
        tags: [],
      };
      expenses.push(expense);
    }
    if (row.tagId !== null && row.tagName !== null)
      expense.tags.push({ id: row.tagId, name: row.tagName, icon: row.tagIcon, color: row.tagColor });
  }
  const total = await db.getFirstAsync<{ count: number }>(
    'SELECT COUNT(*) AS count FROM expenses',
  );
  return { expenses, hasAny: (total?.count ?? 0) > 0 };
}

export async function saveExpenses(
  db: SQLite.SQLiteDatabase,
  expenses: ExpenseInput[],
) {
  if (expenses.length === 0) throw new Error('Add at least one expense.');
  for (const expense of expenses) {
    const error = validateExpense(expense);
    if (error) throw new Error(error);
  }
  await db.withExclusiveTransactionAsync(async (transaction) => {
    for (const expense of expenses) {
      const result = await transaction.runAsync(
        'INSERT INTO expenses (amount, date, description) VALUES (CAST(? AS INTEGER), ?, ?)',
        amountToPaise(expense.amount).toString(),
        expense.date,
        expense.description,
      );
      for (const tagId of new Set(expense.tagIds ?? [])) {
        const tag = await transaction.getFirstAsync<Tag>(
          'SELECT id, name FROM tags WHERE id = ?',
          tagId,
        );
        if (!tag) throw new Error('A selected tag no longer exists.');
        await transaction.runAsync(
          'INSERT INTO expense_tags (expense_id, tag_id) VALUES (?, ?)',
          result.lastInsertRowId,
          tagId,
        );
      }
    }
  });
}

export async function updateExpense(db: SQLite.SQLiteDatabase, id: number, expense: ExpenseInput) {
  const error = validateExpense(expense);
  if (error) throw new Error(error);
  await db.withExclusiveTransactionAsync(async (transaction) => {
    const result = await transaction.runAsync(
      'UPDATE expenses SET amount = CAST(? AS INTEGER), date = ?, description = ? WHERE id = ?',
      amountToPaise(expense.amount).toString(), expense.date, expense.description, id,
    );
    if (!result.changes) throw new Error('Expense no longer exists.');
    await transaction.runAsync('DELETE FROM expense_tags WHERE expense_id = ?', id);
    for (const tagId of new Set(expense.tagIds ?? [])) {
      const tag = await transaction.getFirstAsync<Tag>('SELECT id, name FROM tags WHERE id = ?', tagId);
      if (!tag) throw new Error('A selected tag no longer exists.');
      await transaction.runAsync('INSERT INTO expense_tags (expense_id, tag_id) VALUES (?, ?)', id, tagId);
    }
  });
}

export async function deleteExpense(db: SQLite.SQLiteDatabase, id: number) {
  await db.withExclusiveTransactionAsync(async (transaction) => {
    await transaction.runAsync('DELETE FROM expense_tags WHERE expense_id = ?', id);
    const result = await transaction.runAsync('DELETE FROM expenses WHERE id = ?', id);
    if (!result.changes) throw new Error('Expense no longer exists.');
  });
}

export async function replaceDeveloperTestData(
  db: SQLite.SQLiteDatabase,
  tags: Tag[],
  expenses: ExpenseInput[],
) {
  if (!__DEV__ || !db.databasePath.endsWith('/savingsail-test-data.db')) {
    throw new Error('Test data can only be changed in the developer test database.');
  }

  for (const expense of expenses) {
    const error = validateExpense(expense);
    if (error) throw new Error(error);
  }

  await db.withExclusiveTransactionAsync(async (transaction) => {
    await transaction.execAsync('DELETE FROM recurring_occurrences; DELETE FROM recurring_tags; DELETE FROM recurring_rules; DELETE FROM expense_tags; DELETE FROM expenses; DELETE FROM tags;');
    for (const tag of tags) {
      await transaction.runAsync('INSERT INTO tags (id, name, icon, color) VALUES (?, ?, ?, ?)', tag.id, tag.name, tag.icon ?? null, tag.color ?? null);
    }
    for (const expense of expenses) {
      const result = await transaction.runAsync(
        'INSERT INTO expenses (amount, date, description) VALUES (CAST(? AS INTEGER), ?, ?)',
        amountToPaise(expense.amount).toString(),
        expense.date,
        expense.description,
      );
      for (const tagId of new Set(expense.tagIds ?? [])) {
        if (!tags.some((tag) => tag.id === tagId)) throw new Error('A fixture tag is missing.');
        await transaction.runAsync(
          'INSERT INTO expense_tags (expense_id, tag_id) VALUES (?, ?)',
          result.lastInsertRowId,
          tagId,
        );
      }
    }
  });
}

import type { SQLiteDatabase } from 'expo-sqlite';

type BackupRow = Record<string, string | number | null>;

export type BackupSnapshot = {
  format: 'savingsail-backup';
  formatVersion: 1;
  createdAt: string;
  appVersion: string;
  data: {
    expenses: BackupRow[];
    tags: BackupRow[];
    expenseTags: BackupRow[];
    recurringRules: BackupRow[];
    recurringTags: BackupRow[];
    recurringOccurrences: BackupRow[];
    settings: BackupRow[];
  };
};

/** Read all related tables from one transaction; amounts remain exact decimal strings. */
export async function createBackupSnapshot(
  database: SQLiteDatabase,
  appVersion: string,
): Promise<BackupSnapshot> {
  if (database.databasePath.endsWith('/savingsail-test-data.db')) {
    throw new Error('Developer test data cannot be backed up.');
  }

  let data: BackupSnapshot['data'] | undefined;
  await database.withExclusiveTransactionAsync(async (transaction) => {
    data = {
      expenses: await transaction.getAllAsync<BackupRow>('SELECT id, CAST(amount AS TEXT) AS amount, date, description FROM expenses ORDER BY id'),
      tags: await transaction.getAllAsync<BackupRow>('SELECT id, name, icon, color FROM tags ORDER BY id'),
      expenseTags: await transaction.getAllAsync<BackupRow>('SELECT expense_id, tag_id FROM expense_tags ORDER BY expense_id, tag_id'),
      recurringRules: await transaction.getAllAsync<BackupRow>('SELECT id, CAST(amount AS TEXT) AS amount, description, frequency, active, next_date FROM recurring_rules ORDER BY id'),
      recurringTags: await transaction.getAllAsync<BackupRow>('SELECT rule_id, tag_id FROM recurring_tags ORDER BY rule_id, tag_id'),
      recurringOccurrences: await transaction.getAllAsync<BackupRow>(
        `SELECT rule_id, occurrence_date,
         CASE WHEN EXISTS (SELECT 1 FROM expenses WHERE expenses.id = recurring_occurrences.expense_id)
         THEN expense_id ELSE NULL END AS expense_id
         FROM recurring_occurrences ORDER BY rule_id, occurrence_date`,
      ),
      settings: await transaction.getAllAsync<BackupRow>('SELECT key, value FROM app_settings ORDER BY key'),
    };
  });

  if (!data) throw new Error('Unable to create backup snapshot.');
  return { format: 'savingsail-backup', formatVersion: 1, createdAt: new Date().toISOString(), appVersion, data };
}

/** Check the envelope and relationships before a backup is offered for restore. */
export function validateBackupSnapshot(input: unknown): asserts input is BackupSnapshot {
  if (!input || typeof input !== 'object') throw new Error('Invalid backup.');
  const snapshot = input as Partial<BackupSnapshot>;
  if (snapshot.format !== 'savingsail-backup' || snapshot.formatVersion !== 1 ||
      typeof snapshot.createdAt !== 'string' || !Number.isFinite(Date.parse(snapshot.createdAt)) ||
      typeof snapshot.appVersion !== 'string' || !snapshot.data || typeof snapshot.data !== 'object') {
    throw new Error('Unsupported or invalid backup.');
  }
  const data = snapshot.data;
  const collections = [data.expenses, data.tags, data.expenseTags, data.recurringRules,
    data.recurringTags, data.recurringOccurrences, data.settings];
  if (collections.some((rows) => !Array.isArray(rows) || rows.some((row) => !row || typeof row !== 'object' || Array.isArray(row)))) {
    throw new Error('Invalid backup records.');
  }

  const integer = (value: unknown) => typeof value === 'number' && Number.isSafeInteger(value) && value > 0;
  const amount = (value: unknown) => typeof value === 'string' && /^[1-9]\d*$/.test(value) &&
    BigInt(value) <= BigInt('9223372036854775807');
  const date = (value: unknown) => typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value) &&
    !Number.isNaN(Date.parse(`${value}T00:00:00Z`)) && new Date(`${value}T00:00:00Z`).toISOString().slice(0, 10) === value;
  const unique = (values: (string | number | null)[]) => new Set(values).size === values.length;
  if (data.expenses.some((row) => !integer(row.id) || !amount(row.amount) || !date(row.date) || !(row.description === null || typeof row.description === 'string')) ||
      data.tags.some((row) => typeof row.id !== 'string' || !row.id || typeof row.name !== 'string' || !row.name.trim() || !(row.icon === null || typeof row.icon === 'string') || !(row.color === null || typeof row.color === 'string')) ||
      !unique(data.expenses.map((row) => row.id)) || !unique(data.tags.map((row) => row.id))) {
    throw new Error('Invalid expense or tag records.');
  }
  const expenseIds = new Set(data.expenses.map((row) => row.id));
  const tagIds = new Set(data.tags.map((row) => row.id));
  const frequencies = new Set(['weekly', '2weeks', '3weeks', 'monthly', '2months', '3months', '6months', 'yearly']);
  if (data.recurringRules.some((row) => !integer(row.id) || !amount(row.amount) || !date(row.next_date) ||
      typeof row.frequency !== 'string' || !frequencies.has(row.frequency) || (row.active !== 0 && row.active !== 1) || !(row.description === null || typeof row.description === 'string')) ||
      !unique(data.recurringRules.map((row) => row.id))) throw new Error('Invalid recurring records.');
  const ruleIds = new Set(data.recurringRules.map((row) => row.id));
  if (data.expenseTags.some((row) => !expenseIds.has(row.expense_id) || !tagIds.has(row.tag_id)) ||
      data.recurringTags.some((row) => !ruleIds.has(row.rule_id) || !tagIds.has(row.tag_id)) ||
      data.recurringOccurrences.some((row) => !ruleIds.has(row.rule_id) || !date(row.occurrence_date) || (row.expense_id !== null && !expenseIds.has(row.expense_id))) ||
      data.settings.some((row) => typeof row.key !== 'string' || !row.key || (row.value !== 0 && row.value !== 1)) ||
      !unique(data.settings.map((row) => row.key))) throw new Error('Invalid backup relationships or settings.');
}

/** Replace local data atomically after the caller has obtained user confirmation. */
export async function restoreBackupSnapshot(database: SQLiteDatabase, input: unknown): Promise<void> {
  if (database.databasePath.endsWith('/savingsail-test-data.db')) {
    throw new Error('Restoring to the developer test database is not supported.');
  }
  validateBackupSnapshot(input);
  const data = input.data;
  await database.withExclusiveTransactionAsync(async (transaction) => {
    await transaction.execAsync('DELETE FROM recurring_occurrences; DELETE FROM recurring_tags; DELETE FROM recurring_rules; DELETE FROM expense_tags; DELETE FROM expenses; DELETE FROM tags; DELETE FROM app_settings;');
    for (const row of data.tags) {
      await transaction.runAsync('INSERT INTO tags (id, name, icon, color) VALUES (?, ?, ?, ?)', row.id, row.name, row.icon, row.color);
    }
    for (const row of data.expenses) {
      await transaction.runAsync('INSERT INTO expenses (id, amount, date, description) VALUES (?, CAST(? AS INTEGER), ?, ?)', row.id, row.amount, row.date, row.description);
    }
    for (const row of data.expenseTags) {
      await transaction.runAsync('INSERT INTO expense_tags (expense_id, tag_id) VALUES (?, ?)', row.expense_id, row.tag_id);
    }
    for (const row of data.recurringRules) {
      await transaction.runAsync('INSERT INTO recurring_rules (id, amount, description, frequency, active, next_date) VALUES (?, CAST(? AS INTEGER), ?, ?, ?, ?)', row.id, row.amount, row.description, row.frequency, row.active, row.next_date);
    }
    for (const row of data.recurringTags) {
      await transaction.runAsync('INSERT INTO recurring_tags (rule_id, tag_id) VALUES (?, ?)', row.rule_id, row.tag_id);
    }
    for (const row of data.recurringOccurrences) {
      await transaction.runAsync('INSERT INTO recurring_occurrences (rule_id, occurrence_date, expense_id) VALUES (?, ?, ?)', row.rule_id, row.occurrence_date, row.expense_id);
    }
    for (const row of data.settings) {
      await transaction.runAsync('INSERT INTO app_settings (key, value) VALUES (?, ?)', row.key, row.value);
    }
    await transaction.runAsync("UPDATE backup_configuration SET enabled = 0, frequency = NULL, next_due_at = NULL, status = 'never', last_attempt_at = NULL, last_success_at = NULL, last_error = NULL WHERE id = 1");
  });
}

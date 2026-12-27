import type { SQLiteDatabase } from 'expo-sqlite';
import { firstBackupDueAt, type BackupFrequency } from './backupSchedule';

export type BackupConfiguration = {
  enabled: number;
  frequency: BackupFrequency | null;
  next_due_at: string | null;
  last_attempt_at: string | null;
  last_success_at: string | null;
  status: 'never' | 'pending' | 'in_progress' | 'success' | 'failed';
  last_error: string | null;
};

export async function initializeBackupConfiguration(database: SQLiteDatabase): Promise<void> {
  await database.execAsync(`CREATE TABLE IF NOT EXISTS backup_configuration (
    id INTEGER PRIMARY KEY CHECK (id = 1),
    enabled INTEGER NOT NULL DEFAULT 0 CHECK (enabled IN (0, 1)),
    frequency TEXT CHECK (frequency IN ('weekly', 'two_weeks', 'monthly')),
    next_due_at TEXT,
    last_attempt_at TEXT,
    last_success_at TEXT,
    status TEXT NOT NULL DEFAULT 'never' CHECK (status IN ('never', 'pending', 'in_progress', 'success', 'failed')),
    last_error TEXT
  )`);
  await database.runAsync('INSERT OR IGNORE INTO backup_configuration (id) VALUES (1)');
}

export async function readBackupConfiguration(database: SQLiteDatabase): Promise<BackupConfiguration> {
  const configuration = await database.getFirstAsync<BackupConfiguration>(
    'SELECT enabled, frequency, next_due_at, last_attempt_at, last_success_at, status, last_error FROM backup_configuration WHERE id = 1',
  );
  if (!configuration) throw new Error('Backup configuration is unavailable.');
  return configuration;
}

/** Mark an immediate attempt pending; actual backup execution is handled separately. */
export async function enableAutomaticBackup(
  database: SQLiteDatabase,
  frequency: BackupFrequency,
  now: Date,
): Promise<void> {
  const nextDueAt = firstBackupDueAt(frequency, now).toISOString();
  await database.runAsync(
    `UPDATE backup_configuration SET enabled = 1, frequency = ?, next_due_at = ?,
     status = 'pending', last_error = NULL WHERE id = 1`,
    frequency, nextDueAt,
  );
}

export async function disableAutomaticBackup(database: SQLiteDatabase): Promise<void> {
  await database.runAsync('UPDATE backup_configuration SET enabled = 0, frequency = NULL, next_due_at = NULL WHERE id = 1');
}

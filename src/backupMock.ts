import type * as SQLite from 'expo-sqlite';
import { createBackupSnapshot, restoreBackupSnapshot, validateBackupSnapshot, type BackupSnapshot } from './backupSnapshot';
import { nextBackupDueAt } from './backupSchedule';
import { readBackupConfiguration } from './backupConfiguration';
import { readSettings } from './settings';
import { backupNative } from './backupNative';

let active: Promise<void> | null = null;
const appVersion: string = require('../app.json').expo.version;

export type BackupProgress = { percent: number; label: string; error?: boolean };
const listeners = new Set<(progress: BackupProgress) => void>();
let currentProgress: BackupProgress | null = null;

export function subscribeBackupProgress(listener: (progress: BackupProgress) => void): () => void {
  listeners.add(listener);
  if (currentProgress) listener(currentProgress);
  return () => { listeners.delete(listener); };
}

function publish(progress: BackupProgress) {
  currentProgress = progress;
  for (const listener of listeners) listener(progress);
}

async function mockUpload(path: string): Promise<void> {
  const delay = 5000 + Math.floor(Math.random() * 15001);
  await new Promise<void>((resolve) => setTimeout(resolve, delay));
  await backupNative.uploadMockBackup(path);
}

export function runMockBackup(database: SQLite.SQLiteDatabase, scheduled = false): Promise<void> {
  if (active) return active;
  active = (async () => {
    let stagedPath: string | null = null;
    const now = new Date();
    const config = await readBackupConfiguration(database);
    await database.runAsync("UPDATE backup_configuration SET status = 'in_progress', last_attempt_at = ?, last_error = NULL WHERE id = 1", now.toISOString());
    try {
      publish({ percent: 0, label: 'Preparing backup…' });
      const snapshot = await createBackupSnapshot(database, appVersion);
      validateBackupSnapshot(snapshot);
      stagedPath = await backupNative.stageMockBackup(JSON.stringify(snapshot));
      publish({ percent: 33, label: 'Backup file ready' });
      const upload = mockUpload(stagedPath);
      publish({ percent: 66, label: 'Uploading mock backup…' });
      await upload;
      const next = scheduled && config.enabled && config.frequency && config.next_due_at && new Date(config.next_due_at) <= now
        ? nextBackupDueAt(config.frequency, new Date(config.next_due_at), now).toISOString()
        : config.next_due_at;
      await database.runAsync("UPDATE backup_configuration SET status = 'success', last_success_at = ?, next_due_at = ?, last_error = NULL WHERE id = 1", new Date().toISOString(), next);
      publish({ percent: 100, label: 'Mock backup complete' });
      try {
        if ((await readSettings(database)).backupNotificationsEnabled) await backupNative.notifyBackupComplete();
      } catch { /* Notification failure must not invalidate a completed backup. */ }
    } catch (error) {
      await database.runAsync("UPDATE backup_configuration SET status = 'failed', last_error = ? WHERE id = 1", 'Mock backup failed.');
      publish({ percent: 0, label: 'Mock backup failed. Please try again.', error: true });
      throw error;
    } finally {
      if (stagedPath) await backupNative.removeMockBackupStage(stagedPath).catch(() => {});
    }
  })().finally(() => { active = null; });
  return active;
}

export async function runDueMockBackup(database: SQLite.SQLiteDatabase): Promise<void> {
  const config = await readBackupConfiguration(database);
  if (config.enabled && (config.status === 'pending' || config.status === 'failed' || config.status === 'in_progress' || (config.next_due_at && new Date(config.next_due_at) <= new Date()))) {
    await runMockBackup(database, true);
  }
}

export async function readMockBackup(): Promise<BackupSnapshot | null> {
  const json = await backupNative.readMockBackup();
  if (!json) return null;
  const snapshot: unknown = JSON.parse(json);
  validateBackupSnapshot(snapshot);
  return snapshot;
}

export async function restoreMockBackup(database: SQLite.SQLiteDatabase): Promise<void> {
  if (active) throw new Error('A backup is in progress.');
  const snapshot = await readMockBackup();
  if (!snapshot) throw new Error('No mock backup found.');
  await restoreBackupSnapshot(database, snapshot);
}

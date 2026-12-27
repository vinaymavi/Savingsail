import type { SQLiteDatabase } from 'expo-sqlite';

export type AppSettings = {
  showNavigationLabels: boolean;
  hideNavigationOnScroll: boolean;
  idleAnimationEnabled: boolean;
  hapticFeedbackEnabled: boolean;
  backupNotificationsEnabled: boolean;
};

export const defaultSettings: AppSettings = {
  showNavigationLabels: false,
  hideNavigationOnScroll: true,
  idleAnimationEnabled: true,
  hapticFeedbackEnabled: true,
  backupNotificationsEnabled: false,
};

// This list is the initial database migration; future settings need a new migration.
export async function seedInitialSettings(database: SQLiteDatabase): Promise<void> {
  const defaults: [keyof AppSettings, number][] = [
    ['showNavigationLabels', 0],
    ['hideNavigationOnScroll', 1],
    ['idleAnimationEnabled', 1],
    ['hapticFeedbackEnabled', 1],
  ];
  for (const [key, value] of defaults) {
    await database.runAsync('INSERT OR IGNORE INTO app_settings (key, value) VALUES (?, ?)', key, value);
  }
}

export async function readSettings(database: SQLiteDatabase): Promise<AppSettings> {
  const rows = await database.getAllAsync<{ key: string; value: number }>(
    'SELECT key, value FROM app_settings',
  );
  const values = new Map(rows.map((row) => [row.key, row.value]));

  function readBoolean(key: keyof AppSettings): boolean {
    const value = values.get(key);
    if (value === undefined) return defaultSettings[key];
    if (value !== 0 && value !== 1) throw new Error(`Invalid setting: ${key}`);
    return value === 1;
  }

  return {
    showNavigationLabels: readBoolean('showNavigationLabels'),
    hideNavigationOnScroll: readBoolean('hideNavigationOnScroll'),
    idleAnimationEnabled: readBoolean('idleAnimationEnabled'),
    hapticFeedbackEnabled: readBoolean('hapticFeedbackEnabled'),
    backupNotificationsEnabled: readBoolean('backupNotificationsEnabled'),
  };
}

export async function saveSetting(database: SQLiteDatabase, key: keyof AppSettings, value: boolean): Promise<void> {
  await database.runAsync(
    'INSERT INTO app_settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value',
    key,
    value ? 1 : 0,
  );
}

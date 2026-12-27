export type BackupFrequency = 'weekly' | 'two_weeks' | 'monthly';

/** Return the first scheduled date after enabling or changing the frequency. */
export function firstBackupDueAt(frequency: BackupFrequency, configuredAt: Date): Date {
  const next = new Date(configuredAt);
  next.setHours(0, 0, 0, 0);

  if (frequency === 'monthly') {
    next.setMonth(next.getMonth() + 1, 0);
    if (next <= configuredAt) next.setMonth(next.getMonth() + 2, 0);
    return next;
  }

  const daysUntilSunday = (7 - next.getDay()) % 7 || 7;
  next.setDate(next.getDate() + daysUntilSunday + (frequency === 'two_weeks' ? 7 : 0));
  return next;
}

/** Advance past missed calendar slots without moving the established schedule. */
export function nextBackupDueAt(frequency: BackupFrequency, previousDueAt: Date, now: Date): Date {
  const next = new Date(previousDueAt);

  while (next <= now) {
    if (frequency === 'monthly') {
      next.setMonth(next.getMonth() + 2, 0);
    } else {
      next.setDate(next.getDate() + (frequency === 'weekly' ? 7 : 14));
    }
  }

  return next;
}

import { requireNativeModule } from 'expo';

export const backupNative = requireNativeModule<{
  stageMockBackup(json: string): Promise<string>;
  uploadMockBackup(path: string): Promise<void>;
  removeMockBackupStage(path: string): Promise<void>;
  readMockBackup(): Promise<string | null>;
  requestBackupNotifications(): Promise<boolean>;
  notifyBackupComplete(): Promise<void>;
}>('LocalIntelligence');

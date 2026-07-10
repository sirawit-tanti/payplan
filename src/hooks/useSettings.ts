import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../db/database';
import type { AppSettings } from '../types/models';
import { createDefaultSettings } from '../db/defaults';

export function useSettings(): AppSettings {
  return useLiveQuery(() => db.settings.get('app-settings'), []) ?? createDefaultSettings();
}

import { db } from './database';
import { createDefaultCategories, createDefaultSettings } from './defaults';

export async function initializeDatabase(): Promise<void> {
  const settingsCount = await db.settings.count();
  if (settingsCount === 0) await db.settings.add(createDefaultSettings());
  const categoryCount = await db.categories.count();
  if (categoryCount === 0) await db.categories.bulkAdd(createDefaultCategories());
}

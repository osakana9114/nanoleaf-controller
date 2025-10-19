import * as fs from 'fs';
import * as path from 'path';

export interface SavedConfig {
  ip: string;
  port: number;
  authToken: string;
  name?: string;
}

const CONFIG_FILE = path.join(process.cwd(), '.nanoleaf-config.json');

/**
 * Load configuration from file
 */
export function loadConfig(): SavedConfig | null {
  try {
    if (!fs.existsSync(CONFIG_FILE)) {
      return null;
    }
    const data = fs.readFileSync(CONFIG_FILE, 'utf-8');
    return JSON.parse(data);
  } catch {
    return null;
  }
}

/**
 * Save configuration to file
 */
export function saveConfig(config: SavedConfig): void {
  fs.writeFileSync(CONFIG_FILE, JSON.stringify(config, null, 2));
}

/**
 * Check if configuration exists
 */
export function configExists(): boolean {
  return fs.existsSync(CONFIG_FILE);
}

/**
 * Delete configuration file
 */
export function deleteConfig(): void {
  if (fs.existsSync(CONFIG_FILE)) {
    fs.unlinkSync(CONFIG_FILE);
  }
}

import os from 'os';
import path from 'path';

const dataFileFromEnv = process.env.RECIPE_CLI_DATA_FILE;

export const DEFAULT_DATA_FILE = dataFileFromEnv && dataFileFromEnv.trim().length > 0
  ? path.resolve(dataFileFromEnv)
  : path.join(os.homedir(), '.recipe-cli', 'recipes.json');

export const DEFAULT_EXPORT_PREFIX = 'recipes-export';

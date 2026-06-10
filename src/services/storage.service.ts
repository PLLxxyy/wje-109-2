import fs from 'fs/promises';
import path from 'path';
import { DEFAULT_DATA_FILE } from '../constants/defaults';
import { Difficulty, RecipeCategory } from '../constants/enums';
import { Ingredient, Recipe } from '../types';
import { RecipeCliError } from '../utils/errors';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item) => typeof item === 'string');
}

function isDifficulty(value: unknown): value is Difficulty {
  return typeof value === 'string' && Object.values(Difficulty).includes(value as Difficulty);
}

function isRecipeCategory(value: unknown): value is RecipeCategory {
  return typeof value === 'string' && Object.values(RecipeCategory).includes(value as RecipeCategory);
}

function isIngredient(value: unknown): value is Ingredient {
  return isRecord(value)
    && typeof value.name === 'string'
    && typeof value.amount === 'number'
    && Number.isFinite(value.amount)
    && typeof value.unit === 'string';
}

function isRecipe(value: unknown): value is Recipe {
  return isRecord(value)
    && typeof value.id === 'string'
    && typeof value.title === 'string'
    && typeof value.description === 'string'
    && isRecipeCategory(value.category)
    && isStringArray(value.tags)
    && Array.isArray(value.ingredients)
    && value.ingredients.every(isIngredient)
    && isStringArray(value.steps)
    && typeof value.prepTime === 'number'
    && Number.isFinite(value.prepTime)
    && typeof value.cookTime === 'number'
    && Number.isFinite(value.cookTime)
    && typeof value.servings === 'number'
    && Number.isFinite(value.servings)
    && isDifficulty(value.difficulty)
    && typeof value.createdAt === 'string'
    && typeof value.updatedAt === 'string';
}

export class StorageService {
  public constructor(private readonly filePath: string = DEFAULT_DATA_FILE) {}

  public getDataFilePath(): string {
    return this.filePath;
  }

  public async ensureStorage(): Promise<void> {
    const directory = path.dirname(this.filePath);
    await fs.mkdir(directory, { recursive: true });

    try {
      await fs.access(this.filePath);
    } catch {
      await fs.writeFile(this.filePath, '[]\n', 'utf8');
    }
  }

  public async readRecipes(): Promise<Recipe[]> {
    await this.ensureStorage();

    let raw: string;
    try {
      raw = await fs.readFile(this.filePath, 'utf8');
    } catch (error) {
      throw new RecipeCliError(`读取数据文件失败：${this.toErrorMessage(error)}`);
    }

    if (raw.trim().length === 0) {
      return [];
    }

    let parsed: unknown;
    try {
      parsed = JSON.parse(raw);
    } catch {
      throw new RecipeCliError(`数据文件格式错误：${this.filePath} 不是有效 JSON。`);
    }

    if (!Array.isArray(parsed) || !parsed.every(isRecipe)) {
      throw new RecipeCliError('数据文件内容不符合食谱格式，请检查 recipes.json。');
    }

    return parsed;
  }

  public async writeRecipes(recipes: Recipe[]): Promise<void> {
    await this.ensureStorage();

    const directory = path.dirname(this.filePath);
    const tempFilePath = path.join(directory, `.recipes.${Date.now()}.tmp`);
    const payload = `${JSON.stringify(recipes, null, 2)}\n`;

    try {
      await fs.writeFile(tempFilePath, payload, 'utf8');
      await fs.rename(tempFilePath, this.filePath);
    } catch (error) {
      await fs.rm(tempFilePath, { force: true }).catch(() => undefined);
      throw new RecipeCliError(`写入数据文件失败，原有数据已保留：${this.toErrorMessage(error)}`);
    }
  }

  private toErrorMessage(error: unknown): string {
    return error instanceof Error ? error.message : '未知文件系统错误';
  }
}

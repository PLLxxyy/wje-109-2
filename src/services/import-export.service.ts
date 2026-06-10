import fs from 'fs/promises';
import path from 'path';
import { DEFAULT_EXPORT_PREFIX } from '../constants/defaults';
import { ExportResult, ImportResult, Recipe } from '../types';
import { RecipeCliError } from '../utils/errors';
import { parseRecipesFromMarkdown, recipesToMarkdown } from '../utils/markdown';
import { RecipeService } from './recipe.service';

function sanitizeFileName(value: string): string {
  return value
    .trim()
    .replace(/[\\/:*?"<>|]/g, '-')
    .replace(/\s+/g, '-')
    .slice(0, 80) || 'recipe';
}

function timestampForFileName(): string {
  return new Date().toISOString().replace(/[-:]/g, '').replace(/\..+$/, '');
}

export class ImportExportService {
  public constructor(private readonly recipeService = new RecipeService()) {}

  public async importMarkdown(filePath: string): Promise<ImportResult> {
    const resolvedPath = path.resolve(filePath);

    let raw: string;
    try {
      raw = await fs.readFile(resolvedPath, 'utf8');
    } catch {
      throw new RecipeCliError(`导入文件不存在或无法读取：${resolvedPath}`);
    }

    const recipes = parseRecipesFromMarkdown(raw);
    await this.recipeService.addRecipes(recipes);

    return {
      imported: recipes.length,
      skipped: 0
    };
  }

  public async exportRecipe(id: string): Promise<ExportResult> {
    const recipe = await this.recipeService.getRecipeById(id);
    if (!recipe) {
      throw new RecipeCliError(`未找到 ID 为 ${id} 的食谱。`);
    }

    const filePath = path.resolve(`${sanitizeFileName(recipe.title)}-${recipe.id}.md`);
    await this.writeMarkdown(filePath, [recipe]);
    return {
      filePath,
      count: 1
    };
  }

  public async exportAllRecipes(): Promise<ExportResult> {
    const recipes = await this.recipeService.listRecipes();
    if (recipes.length === 0) {
      throw new RecipeCliError('当前没有可导出的食谱。');
    }

    const filePath = path.resolve(`${DEFAULT_EXPORT_PREFIX}-${timestampForFileName()}.md`);
    await this.writeMarkdown(filePath, recipes);
    return {
      filePath,
      count: recipes.length
    };
  }

  private async writeMarkdown(filePath: string, recipes: Recipe[]): Promise<void> {
    const markdown = `${recipesToMarkdown(recipes)}\n`;

    try {
      await fs.writeFile(filePath, markdown, 'utf8');
    } catch (error) {
      const message = error instanceof Error ? error.message : '未知文件系统错误';
      throw new RecipeCliError(`导出 Markdown 失败：${message}`);
    }
  }
}

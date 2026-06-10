import chalk from 'chalk';
import { Command } from 'commander';
import { Difficulty, RecipeCategory } from '../constants/enums';
import { RecipeService } from '../services/recipe.service';
import { SearchService } from '../services/search.service';
import { ListCommandOptions, ListFilters } from '../types';
import { RecipeCliError } from '../utils/errors';
import { formatRecipeTable } from '../utils/table-formatter';

function parseCategory(value: string): RecipeCategory {
  if (Object.values(RecipeCategory).includes(value as RecipeCategory)) {
    return value as RecipeCategory;
  }

  throw new RecipeCliError(`分类无效：${value}。可选值：${Object.values(RecipeCategory).join(', ')}`);
}

function parseDifficulty(value: string): Difficulty {
  if (Object.values(Difficulty).includes(value as Difficulty)) {
    return value as Difficulty;
  }

  throw new RecipeCliError(`难度无效：${value}。可选值：${Object.values(Difficulty).join(', ')}`);
}

function parseMaxPrepTime(value: string): number {
  const num = Number(value);
  if (isNaN(num) || num < 0) {
    throw new RecipeCliError(`最长准备时间无效：${value}。请输入非负整数（单位：分钟）。`);
  }

  return Math.floor(num);
}

export async function runListCommand(options: ListCommandOptions = {}): Promise<void> {
  const recipeService = new RecipeService();
  const searchService = new SearchService();
  const filters: ListFilters = {};

  if (options.category) {
    filters.category = parseCategory(options.category);
  }

  if (options.tag && options.tag.trim().length > 0) {
    filters.tag = options.tag.trim();
  }

  if (options.difficulty) {
    filters.difficulty = parseDifficulty(options.difficulty);
  }

  if (options['max-prep-time']) {
    filters.maxPrepTime = parseMaxPrepTime(options['max-prep-time']);
  }

  const recipes = await recipeService.listRecipes();
  const filteredRecipes = searchService.filterRecipes(recipes, filters);
  console.log(formatRecipeTable(filteredRecipes));

  if (filteredRecipes.length > 0) {
    console.log(chalk.gray(`共 ${filteredRecipes.length} 条食谱。`));
  }
}

export function registerListCommand(program: Command): void {
  program
    .command('list')
    .description('列出食谱')
    .option('--category <cat>', '按分类筛选')
    .option('--tag <tag>', '按标签筛选')
    .option('--difficulty <level>', '按难度筛选')
    .option('--max-prep-time <minutes>', '按最长准备时间筛选（分钟）')
    .action(async (options: ListCommandOptions) => runListCommand(options));
}

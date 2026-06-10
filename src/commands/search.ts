import chalk from 'chalk';
import { Command } from 'commander';
import { RecipeService } from '../services/recipe.service';
import { SearchService } from '../services/search.service';
import { RecipeCliError } from '../utils/errors';
import { formatRecipeTable } from '../utils/table-formatter';

export async function runSearchCommand(keyword: string): Promise<void> {
  if (keyword.trim().length === 0) {
    throw new RecipeCliError('搜索关键词不能为空。');
  }

  const recipeService = new RecipeService();
  const searchService = new SearchService();
  const recipes = await recipeService.listRecipes();
  const results = searchService.searchRecipes(recipes, keyword);

  console.log(formatRecipeTable(results));
  if (results.length > 0) {
    console.log(chalk.gray(`共找到 ${results.length} 条结果。`));
  }
}

export function registerSearchCommand(program: Command): void {
  program
    .command('search <keyword>')
    .description('搜索食谱')
    .action(async (keyword: string) => runSearchCommand(keyword));
}

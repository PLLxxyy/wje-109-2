import { Command } from 'commander';
import { RecipeService } from '../services/recipe.service';
import { RecipeCliError } from '../utils/errors';
import { formatRecipeDetail } from '../utils/table-formatter';

export async function runShowCommand(id: string): Promise<void> {
  const recipeService = new RecipeService();
  const recipe = await recipeService.getRecipeById(id);

  if (!recipe) {
    throw new RecipeCliError(`未找到 ID 为 ${id} 的食谱。`);
  }

  console.log(formatRecipeDetail(recipe));
}

export function registerShowCommand(program: Command): void {
  program
    .command('show <id>')
    .description('查看食谱详情')
    .action(async (id: string) => runShowCommand(id));
}

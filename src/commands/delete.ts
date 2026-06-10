import chalk from 'chalk';
import { Command } from 'commander';
import { confirmDeleteRecipe } from '../prompts/confirm-prompts';
import { RecipeService } from '../services/recipe.service';
import { RecipeCliError } from '../utils/errors';

export async function runDeleteCommand(id: string): Promise<void> {
  const recipeService = new RecipeService();
  const recipe = await recipeService.getRecipeById(id);

  if (!recipe) {
    throw new RecipeCliError(`未找到 ID 为 ${id} 的食谱。`);
  }

  const confirmed = await confirmDeleteRecipe(recipe.title);
  if (!confirmed) {
    console.log(chalk.yellow('已取消删除。'));
    return;
  }

  await recipeService.deleteRecipe(id);
  console.log(chalk.green(`已删除食谱：${recipe.title}`));
}

export function registerDeleteCommand(program: Command): void {
  program
    .command('delete <id>')
    .description('删除食谱')
    .action(async (id: string) => runDeleteCommand(id));
}

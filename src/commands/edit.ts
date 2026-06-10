import chalk from 'chalk';
import { Command } from 'commander';
import { promptForRecipeUpdate } from '../prompts/edit-prompts';
import { RecipeService } from '../services/recipe.service';
import { RecipeCliError } from '../utils/errors';

export async function runEditCommand(id: string): Promise<void> {
  const recipeService = new RecipeService();
  const recipe = await recipeService.getRecipeById(id);

  if (!recipe) {
    throw new RecipeCliError(`未找到 ID 为 ${id} 的食谱。`);
  }

  const update = await promptForRecipeUpdate(recipe);
  if (!update) {
    console.log(chalk.yellow('已取消编辑。'));
    return;
  }

  const updatedRecipe = await recipeService.updateRecipe(id, update);
  console.log(chalk.green(`编辑成功：${updatedRecipe.title}`));
}

export function registerEditCommand(program: Command): void {
  program
    .command('edit <id>')
    .description('编辑食谱')
    .action(async (id: string) => runEditCommand(id));
}

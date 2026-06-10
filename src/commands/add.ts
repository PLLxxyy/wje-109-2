import chalk from 'chalk';
import { Command } from 'commander';
import { promptForRecipeInput } from '../prompts/add-prompts';
import { RecipeService } from '../services/recipe.service';

export async function runAddCommand(): Promise<void> {
  const input = await promptForRecipeInput();

  if (!input) {
    console.log(chalk.yellow('已取消添加食谱。'));
    return;
  }

  const recipeService = new RecipeService();
  const recipe = await recipeService.addRecipe(input);
  console.log(chalk.green(`添加成功：${recipe.title}（ID: ${recipe.id}）`));
}

export function registerAddCommand(program: Command): void {
  program
    .command('add')
    .description('交互式添加食谱')
    .action(async () => runAddCommand());
}

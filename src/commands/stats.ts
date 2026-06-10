import { Command } from 'commander';
import { RecipeService } from '../services/recipe.service';
import { StatsService } from '../services/stats.service';
import { formatStats } from '../utils/table-formatter';

export async function runStatsCommand(): Promise<void> {
  const recipeService = new RecipeService();
  const statsService = new StatsService();
  const recipes = await recipeService.listRecipes();
  const summary = statsService.summarize(recipes);
  console.log(formatStats(summary));
}

export function registerStatsCommand(program: Command): void {
  program
    .command('stats')
    .description('统计信息')
    .action(async () => runStatsCommand());
}

import chalk from 'chalk';
import { Command } from 'commander';
import inquirer from 'inquirer';
import { confirmRemoveTag } from '../prompts/confirm-prompts';
import { RecipeService } from '../services/recipe.service';
import { SearchService } from '../services/search.service';
import { TagAnswer, TagsMenuAnswer } from '../types';
import { formatRecipeTable, formatTags } from '../utils/table-formatter';

async function promptForTag(message: string, tags: string[]): Promise<string | null> {
  if (tags.length === 0) {
    console.log(chalk.yellow('当前没有可用标签。'));
    return null;
  }

  const answer = await inquirer.prompt<TagAnswer>([
    {
      type: 'list',
      name: 'tag',
      message,
      choices: tags
    }
  ]);

  return answer.tag;
}

export async function runTagsCommand(): Promise<void> {
  const recipeService = new RecipeService();
  const searchService = new SearchService();

  while (true) {
    const answer = await inquirer.prompt<TagsMenuAnswer>([
      {
        type: 'list',
        name: 'action',
        message: '标签管理：',
        choices: [
          { name: '查看所有标签', value: 'view' },
          { name: '按标签筛选食谱', value: 'filter' },
          { name: '删除标签', value: 'delete' },
          { name: '返回', value: 'back' }
        ]
      }
    ]);

    if (answer.action === 'back') {
      return;
    }

    const tags = await recipeService.getAllTags();

    if (answer.action === 'view') {
      console.log(formatTags(tags));
    }

    if (answer.action === 'filter') {
      const tag = await promptForTag('选择要筛选的标签：', tags.map((item) => item.tag));
      if (tag) {
        const recipes = await recipeService.listRecipes();
        console.log(formatRecipeTable(searchService.filterRecipes(recipes, { tag })));
      }
    }

    if (answer.action === 'delete') {
      const tag = await promptForTag('选择要删除的标签：', tags.map((item) => item.tag));
      if (tag) {
        const confirmed = await confirmRemoveTag(tag);
        if (confirmed) {
          const changedCount = await recipeService.removeTag(tag);
          console.log(chalk.green(`已从 ${changedCount} 条食谱中删除标签「${tag}」。`));
        } else {
          console.log(chalk.yellow('已取消删除标签。'));
        }
      }
    }
  }
}

export function registerTagsCommand(program: Command): void {
  program
    .command('tags')
    .description('标签管理')
    .action(async () => runTagsCommand());
}

import chalk from 'chalk';
import { CATEGORY_LABELS, DIFFICULTY_LABELS } from '../constants/enums';
import { Recipe, StatsSummary, TagCount } from '../types';

function pad(value: string, width: number): string {
  return value.length >= width ? value : value.padEnd(width, ' ');
}

function formatMinute(value: number): string {
  return `${value}分钟`;
}

function formatIngredient(recipe: Recipe): string {
  return recipe.ingredients
    .map((ingredient) => {
      if (ingredient.amount === 0) {
        return `${ingredient.name}${ingredient.unit}`;
      }

      return `${ingredient.name}${ingredient.amount}${ingredient.unit}`;
    })
    .join('、');
}

export function formatRecipeTable(recipes: Recipe[]): string {
  if (recipes.length === 0) {
    return chalk.yellow('没有找到符合条件的食谱。');
  }

  const header = [
    pad('ID', 14),
    pad('名称', 18),
    pad('分类', 14),
    pad('难度', 8),
    pad('总时间', 10),
    '标签'
  ].join(' ');

  const rows = recipes.map((recipe) => [
    pad(recipe.id, 14),
    pad(recipe.title, 18),
    pad(CATEGORY_LABELS[recipe.category], 14),
    pad(DIFFICULTY_LABELS[recipe.difficulty], 8),
    pad(formatMinute(recipe.prepTime + recipe.cookTime), 10),
    recipe.tags.join(', ')
  ].join(' '));

  return [
    chalk.bold.cyan(header),
    chalk.gray('-'.repeat(88)),
    ...rows
  ].join('\n');
}

export function formatRecipeDetail(recipe: Recipe): string {
  return [
    chalk.bold.cyan(`\n${recipe.title}`),
    chalk.gray(`ID: ${recipe.id}`),
    '',
    `${chalk.bold('描述：')} ${recipe.description}`,
    `${chalk.bold('分类：')} ${CATEGORY_LABELS[recipe.category]} (${recipe.category})`,
    `${chalk.bold('难度：')} ${DIFFICULTY_LABELS[recipe.difficulty]} (${recipe.difficulty})`,
    `${chalk.bold('标签：')} ${recipe.tags.length > 0 ? recipe.tags.join(', ') : '无'}`,
    `${chalk.bold('时间：')} 准备 ${recipe.prepTime} 分钟，烹饪 ${recipe.cookTime} 分钟`,
    `${chalk.bold('份量：')} ${recipe.servings} 人份`,
    '',
    chalk.bold('食材：'),
    `  ${formatIngredient(recipe)}`,
    '',
    chalk.bold('步骤：'),
    ...recipe.steps.map((step, index) => `  ${index + 1}. ${step}`),
    '',
    chalk.gray(`创建时间：${recipe.createdAt}`),
    chalk.gray(`更新时间：${recipe.updatedAt}`)
  ].join('\n');
}

export function formatTags(tags: TagCount[]): string {
  if (tags.length === 0) {
    return chalk.yellow('当前没有标签。');
  }

  return tags.map((tag) => `${chalk.cyan(tag.tag)} ${chalk.gray(`(${tag.count})`)}`).join('\n');
}

function formatTagCloud(tags: TagCount[]): string {
  if (tags.length === 0) {
    return '无标签';
  }

  const maxCount = Math.max(...tags.map((tag) => tag.count));
  return tags.map((tag) => {
    const density = Math.max(1, Math.round((tag.count / maxCount) * 10));
    return `${pad(tag.tag, 12)} ${'#'.repeat(density)} ${tag.count}`;
  }).join('\n');
}

export function formatStats(summary: StatsSummary): string {
  const categoryRows = summary.categories.map((category) => `  ${pad(category.name, 12)} ${category.count}`);
  const difficultyRows = summary.difficulties.map((difficulty) => `  ${pad(difficulty.difficulty, 8)} ${difficulty.count}`);

  return [
    chalk.bold.cyan('食谱统计'),
    chalk.gray('-'.repeat(32)),
    `总数：${summary.total}`,
    `平均准备时间：${summary.averagePrepTime} 分钟`,
    `平均烹饪时间：${summary.averageCookTime} 分钟`,
    `平均总时间：${summary.averageTotalTime} 分钟`,
    '',
    chalk.bold('分类分布：'),
    ...categoryRows,
    '',
    chalk.bold('难度分布：'),
    ...difficultyRows,
    '',
    chalk.bold('标签词云：'),
    formatTagCloud(summary.tags)
  ].join('\n');
}

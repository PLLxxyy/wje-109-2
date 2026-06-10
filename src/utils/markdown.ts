import { Difficulty, RecipeCategory } from '../constants/enums';
import { Ingredient, Recipe, RecipeInput } from '../types';
import { RecipeCliError } from './errors';

function sectionContent(block: string, title: string): string {
  const lines = block.replace(/\r\n/g, '\n').split('\n');
  const startIndex = lines.findIndex((line) => line.trim() === `## ${title}`);

  if (startIndex === -1) {
    return '';
  }

  const content: string[] = [];
  for (const line of lines.slice(startIndex + 1)) {
    if (/^##\s+/.test(line)) {
      break;
    }

    content.push(line);
  }

  return content.join('\n').trim();
}

function parseTags(raw: string): string[] {
  return raw
    .split(/[,，]/)
    .map((tag) => tag.trim())
    .filter((tag) => tag.length > 0);
}

function parseCategory(raw: string, title: string): RecipeCategory {
  const value = raw.trim();
  if (Object.values(RecipeCategory).includes(value as RecipeCategory)) {
    return value as RecipeCategory;
  }

  throw new RecipeCliError(`食谱「${title}」的分类无效：${value}`);
}

function parseDifficulty(raw: string, title: string): Difficulty {
  const value = raw.trim();
  if (Object.values(Difficulty).includes(value as Difficulty)) {
    return value as Difficulty;
  }

  throw new RecipeCliError(`食谱「${title}」的难度无效：${value}`);
}

function parseNumber(value: string, fieldName: string, title: string): number {
  const parsed = Number(value);
  if (!Number.isFinite(parsed) || parsed < 0) {
    throw new RecipeCliError(`食谱「${title}」的${fieldName}格式错误。`);
  }

  return parsed;
}

function parseIngredientLine(line: string, title: string): Ingredient {
  const cleanLine = line.replace(/^[-*]\s*/, '').trim();

  if (cleanLine.length === 0) {
    throw new RecipeCliError(`食谱「${title}」存在空食材行。`);
  }

  const spacedMatch = cleanLine.match(/^(.+?)\s+([0-9]+(?:\.[0-9]+)?)\s*(.*)$/);
  if (spacedMatch) {
    return {
      name: spacedMatch[1].trim(),
      amount: parseNumber(spacedMatch[2], '食材用量', title),
      unit: spacedMatch[3].trim() || '份'
    };
  }

  const compactMatch = cleanLine.match(/^(.+?)([0-9]+(?:\.[0-9]+)?)(.*)$/);
  if (compactMatch) {
    return {
      name: compactMatch[1].trim(),
      amount: parseNumber(compactMatch[2], '食材用量', title),
      unit: compactMatch[3].trim() || '份'
    };
  }

  const flexibleAmountMatch = cleanLine.match(/^(.+?)\s*(适量.*)$/);
  if (flexibleAmountMatch) {
    return {
      name: flexibleAmountMatch[1].trim(),
      amount: 0,
      unit: flexibleAmountMatch[2].trim()
    };
  }

  return {
    name: cleanLine,
    amount: 0,
    unit: '适量'
  };
}

function parseIngredients(raw: string, title: string): Ingredient[] {
  const ingredients = raw
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => /^[-*]\s+/.test(line))
    .map((line) => parseIngredientLine(line, title));

  if (ingredients.length === 0) {
    throw new RecipeCliError(`食谱「${title}」缺少食材。`);
  }

  return ingredients;
}

function parseSteps(raw: string, title: string): string[] {
  const steps = raw
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => /^\d+\.\s+/.test(line))
    .map((line) => line.replace(/^\d+\.\s+/, '').trim())
    .filter((line) => line.length > 0);

  if (steps.length === 0) {
    throw new RecipeCliError(`食谱「${title}」缺少步骤。`);
  }

  return steps;
}

function parseTime(raw: string, title: string): { prepTime: number; cookTime: number } {
  const prepMatch = raw.match(/准备时间[:：]\s*([0-9]+(?:\.[0-9]+)?)\s*分钟/);
  const cookMatch = raw.match(/烹饪时间[:：]\s*([0-9]+(?:\.[0-9]+)?)\s*分钟/);

  if (!prepMatch || !cookMatch) {
    throw new RecipeCliError(`食谱「${title}」的时间格式错误。`);
  }

  return {
    prepTime: parseNumber(prepMatch[1], '准备时间', title),
    cookTime: parseNumber(cookMatch[1], '烹饪时间', title)
  };
}

function parseServings(raw: string, title: string): number {
  const match = raw.match(/([0-9]+(?:\.[0-9]+)?)\s*人份/);
  if (!match) {
    throw new RecipeCliError(`食谱「${title}」的份量格式错误。`);
  }

  return parseNumber(match[1], '份量', title);
}

function splitRecipeBlocks(markdown: string): string[] {
  const normalized = markdown.replace(/\r\n/g, '\n').trim();
  if (normalized.length === 0) {
    return [];
  }

  return normalized
    .split(/\n-{3,}\n/g)
    .map((block) => block.trim())
    .filter((block) => block.length > 0);
}

export function parseRecipesFromMarkdown(markdown: string): RecipeInput[] {
  const blocks = splitRecipeBlocks(markdown);
  const recipes = blocks.map((block) => {
    const titleMatch = block.match(/^#\s+(.+)$/m);
    if (!titleMatch) {
      throw new RecipeCliError('Markdown 导入失败：每个食谱必须以一级标题开头。');
    }

    const title = titleMatch[1].trim();
    const description = sectionContent(block, '描述');
    if (description.length === 0) {
      throw new RecipeCliError(`食谱「${title}」缺少描述。`);
    }

    const category = parseCategory(sectionContent(block, '分类'), title);
    const difficulty = parseDifficulty(sectionContent(block, '难度'), title);
    const tags = parseTags(sectionContent(block, '标签'));
    const ingredients = parseIngredients(sectionContent(block, '食材'), title);
    const steps = parseSteps(sectionContent(block, '步骤'), title);
    const time = parseTime(sectionContent(block, '时间'), title);
    const servings = parseServings(sectionContent(block, '份量'), title);

    return {
      title,
      description,
      category,
      difficulty,
      tags,
      ingredients,
      steps,
      prepTime: time.prepTime,
      cookTime: time.cookTime,
      servings
    };
  });

  if (recipes.length === 0) {
    throw new RecipeCliError('Markdown 文件中没有可导入的食谱。');
  }

  return recipes;
}

function ingredientToMarkdown(ingredient: Ingredient): string {
  if (ingredient.amount === 0 && ingredient.unit.trim().length > 0) {
    return `- ${ingredient.name} ${ingredient.unit}`;
  }

  return `- ${ingredient.name} ${ingredient.amount} ${ingredient.unit}`;
}

export function recipesToMarkdown(recipes: Recipe[]): string {
  return recipes
    .map((recipe) => [
      `# ${recipe.title}`,
      '',
      '## 描述',
      recipe.description,
      '',
      '## 分类',
      recipe.category,
      '',
      '## 难度',
      recipe.difficulty,
      '',
      '## 标签',
      recipe.tags.join(', '),
      '',
      '## 食材',
      ...recipe.ingredients.map(ingredientToMarkdown),
      '',
      '## 步骤',
      ...recipe.steps.map((step, index) => `${index + 1}. ${step}`),
      '',
      '## 时间',
      `- 准备时间：${recipe.prepTime}分钟`,
      `- 烹饪时间：${recipe.cookTime}分钟`,
      '',
      '## 份量',
      `${recipe.servings}人份`
    ].join('\n'))
    .join('\n\n---\n\n');
}

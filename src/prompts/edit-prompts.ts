import inquirer from 'inquirer';
import { CATEGORY_CHOICES, DIFFICULTY_CHOICES } from '../constants/enums';
import {
  EditCategoryAnswer,
  EditDifficultyAnswer,
  EditFieldAnswer,
  EditNumberAnswer,
  EditTagsAnswer,
  EditTextAnswer,
  EditTimeAnswers,
  Recipe,
  RecipeUpdate
} from '../types';
import { promptForIngredients, promptForSteps } from './add-prompts';

function requireText(fieldName: string) {
  return (value: string): true | string => value.trim().length > 0 ? true : `请输入${fieldName}。`;
}

function validateNonNegativeNumber(fieldName: string) {
  return (value: string): true | string => {
    const parsed = Number(value);
    return Number.isFinite(parsed) && parsed >= 0 ? true : `${fieldName}必须是大于等于 0 的数字。`;
  };
}

function validatePositiveNumber(fieldName: string) {
  return (value: string): true | string => {
    const parsed = Number(value);
    return Number.isFinite(parsed) && parsed > 0 ? true : `${fieldName}必须是大于 0 的数字。`;
  };
}

function toNumber(value: string): number {
  return Number(value);
}

function splitTags(value: string): string[] {
  return value
    .split(/[,，]/)
    .map((tag) => tag.trim())
    .filter((tag) => tag.length > 0);
}

export async function promptForRecipeUpdate(recipe: Recipe): Promise<RecipeUpdate | null> {
  const fieldAnswer = await inquirer.prompt<EditFieldAnswer>([
    {
      type: 'list',
      name: 'field',
      message: `选择要编辑的字段：${recipe.title}`,
      choices: [
        { name: '名称', value: 'title' },
        { name: '描述', value: 'description' },
        { name: '分类', value: 'category' },
        { name: '难度', value: 'difficulty' },
        { name: '标签', value: 'tags' },
        { name: '食材', value: 'ingredients' },
        { name: '步骤', value: 'steps' },
        { name: '时间', value: 'time' },
        { name: '份量', value: 'servings' },
        { name: '取消', value: 'cancel' }
      ]
    }
  ]);

  switch (fieldAnswer.field) {
    case 'title': {
      const answer = await inquirer.prompt<EditTextAnswer>([
        {
          type: 'input',
          name: 'value',
          message: '新的食谱名称：',
          default: recipe.title,
          validate: requireText('食谱名称')
        }
      ]);
      return { title: answer.value.trim() };
    }
    case 'description': {
      const answer = await inquirer.prompt<EditTextAnswer>([
        {
          type: 'input',
          name: 'value',
          message: '新的简要描述：',
          default: recipe.description,
          validate: requireText('简要描述')
        }
      ]);
      return { description: answer.value.trim() };
    }
    case 'category': {
      const answer = await inquirer.prompt<EditCategoryAnswer>([
        {
          type: 'list',
          name: 'value',
          message: '新的分类：',
          default: recipe.category,
          choices: CATEGORY_CHOICES
        }
      ]);
      return { category: answer.value };
    }
    case 'difficulty': {
      const answer = await inquirer.prompt<EditDifficultyAnswer>([
        {
          type: 'list',
          name: 'value',
          message: '新的难度：',
          default: recipe.difficulty,
          choices: DIFFICULTY_CHOICES
        }
      ]);
      return { difficulty: answer.value };
    }
    case 'tags': {
      const answer = await inquirer.prompt<EditTagsAnswer>([
        {
          type: 'input',
          name: 'value',
          message: '新的标签（逗号分隔，可留空）：',
          default: recipe.tags.join(', ')
        }
      ]);
      return { tags: splitTags(answer.value) };
    }
    case 'ingredients': {
      console.log('重新录入食材。');
      return { ingredients: await promptForIngredients() };
    }
    case 'steps': {
      console.log('重新录入步骤。');
      return { steps: await promptForSteps() };
    }
    case 'time': {
      const answer = await inquirer.prompt<EditTimeAnswers>([
        {
          type: 'input',
          name: 'prepTime',
          message: '新的准备时间（分钟）：',
          default: recipe.prepTime,
          validate: validateNonNegativeNumber('准备时间'),
          filter: toNumber
        },
        {
          type: 'input',
          name: 'cookTime',
          message: '新的烹饪时间（分钟）：',
          default: recipe.cookTime,
          validate: validateNonNegativeNumber('烹饪时间'),
          filter: toNumber
        }
      ]);
      return {
        prepTime: answer.prepTime,
        cookTime: answer.cookTime
      };
    }
    case 'servings': {
      const answer = await inquirer.prompt<EditNumberAnswer>([
        {
          type: 'input',
          name: 'value',
          message: '新的份量（人份）：',
          default: recipe.servings,
          validate: validatePositiveNumber('份量'),
          filter: toNumber
        }
      ]);
      return { servings: answer.value };
    }
    case 'cancel':
      return null;
  }
}

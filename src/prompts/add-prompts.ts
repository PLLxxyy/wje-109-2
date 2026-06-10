import inquirer from 'inquirer';
import { CATEGORY_CHOICES, DIFFICULTY_CHOICES } from '../constants/enums';
import {
  AddRecipeAnswers,
  Ingredient,
  IngredientDetailAnswers,
  IngredientNameAnswer,
  RecipeInput,
  StepAnswer
} from '../types';
import { confirmRecipeSave } from './confirm-prompts';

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

export async function promptForIngredients(): Promise<Ingredient[]> {
  const ingredients: Ingredient[] = [];

  while (true) {
    const nameAnswer = await inquirer.prompt<IngredientNameAnswer>([
      {
        type: 'input',
        name: 'name',
        message: '食材名称（留空结束）：'
      }
    ]);

    const name = nameAnswer.name.trim();
    if (name.length === 0) {
      if (ingredients.length === 0) {
        console.log('请至少添加一种食材。');
        continue;
      }
      break;
    }

    const detailAnswer = await inquirer.prompt<IngredientDetailAnswers>([
      {
        type: 'input',
        name: 'amount',
        message: '用量数值：',
        default: 1,
        validate: validateNonNegativeNumber('用量'),
        filter: toNumber
      },
      {
        type: 'input',
        name: 'unit',
        message: '单位（克、毫升、个、勺、适量等）：',
        default: '克',
        validate: requireText('单位')
      }
    ]);

    ingredients.push({
      name,
      amount: detailAnswer.amount,
      unit: detailAnswer.unit.trim()
    });
  }

  return ingredients;
}

export async function promptForSteps(): Promise<string[]> {
  const steps: string[] = [];

  while (true) {
    const answer = await inquirer.prompt<StepAnswer>([
      {
        type: 'input',
        name: 'step',
        message: `第 ${steps.length + 1} 步（留空结束）：`
      }
    ]);

    const step = answer.step.trim();
    if (step.length === 0) {
      if (steps.length === 0) {
        console.log('请至少添加一个步骤。');
        continue;
      }
      break;
    }

    steps.push(step);
  }

  return steps;
}

export async function promptForRecipeInput(): Promise<RecipeInput | null> {
  const baseAnswers = await inquirer.prompt<AddRecipeAnswers>([
    {
      type: 'input',
      name: 'title',
      message: '食谱名称：',
      validate: requireText('食谱名称')
    },
    {
      type: 'input',
      name: 'description',
      message: '简要描述：',
      validate: requireText('简要描述')
    },
    {
      type: 'list',
      name: 'category',
      message: '分类：',
      choices: CATEGORY_CHOICES
    },
    {
      type: 'list',
      name: 'difficulty',
      message: '难度：',
      choices: DIFFICULTY_CHOICES
    },
    {
      type: 'input',
      name: 'prepTime',
      message: '准备时间（分钟）：',
      default: 10,
      validate: validateNonNegativeNumber('准备时间'),
      filter: toNumber
    },
    {
      type: 'input',
      name: 'cookTime',
      message: '烹饪时间（分钟）：',
      default: 20,
      validate: validateNonNegativeNumber('烹饪时间'),
      filter: toNumber
    },
    {
      type: 'input',
      name: 'servings',
      message: '份量（人份）：',
      default: 2,
      validate: validatePositiveNumber('份量'),
      filter: toNumber
    },
    {
      type: 'input',
      name: 'tags',
      message: '标签（逗号分隔，可留空）：'
    }
  ]);

  console.log('\n开始添加食材。');
  const ingredients = await promptForIngredients();
  console.log('\n开始添加步骤。');
  const steps = await promptForSteps();

  const recipeInput: RecipeInput = {
    title: baseAnswers.title.trim(),
    description: baseAnswers.description.trim(),
    category: baseAnswers.category,
    difficulty: baseAnswers.difficulty,
    prepTime: baseAnswers.prepTime,
    cookTime: baseAnswers.cookTime,
    servings: baseAnswers.servings,
    tags: splitTags(baseAnswers.tags),
    ingredients,
    steps
  };

  const confirmed = await confirmRecipeSave(recipeInput);
  return confirmed ? recipeInput : null;
}

import inquirer from 'inquirer';
import { ConfirmAnswer, RecipeInput } from '../types';

export async function confirmRecipeSave(recipe: RecipeInput): Promise<boolean> {
  console.log('\n即将保存以下食谱：');
  console.log(`名称：${recipe.title}`);
  console.log(`描述：${recipe.description}`);
  console.log(`食材数量：${recipe.ingredients.length}`);
  console.log(`步骤数量：${recipe.steps.length}`);
  console.log(`标签：${recipe.tags.length > 0 ? recipe.tags.join(', ') : '无'}`);

  const answer = await inquirer.prompt<ConfirmAnswer>([
    {
      type: 'confirm',
      name: 'confirmed',
      message: '确认保存吗？',
      default: true
    }
  ]);

  return answer.confirmed;
}

export async function confirmDeleteRecipe(title: string): Promise<boolean> {
  const answer = await inquirer.prompt<ConfirmAnswer>([
    {
      type: 'confirm',
      name: 'confirmed',
      message: `确认删除「${title}」吗？此操作不可恢复。`,
      default: false
    }
  ]);

  return answer.confirmed;
}

export async function confirmRemoveTag(tag: string): Promise<boolean> {
  const answer = await inquirer.prompt<ConfirmAnswer>([
    {
      type: 'confirm',
      name: 'confirmed',
      message: `确认从所有食谱中删除标签「${tag}」吗？`,
      default: false
    }
  ]);

  return answer.confirmed;
}

import { Recipe, RecipeInput, RecipeUpdate, TagCount } from '../types';
import { generateRecipeId } from '../utils/id-generator';
import { RecipeCliError } from '../utils/errors';
import { StorageService } from './storage.service';

export class RecipeService {
  public constructor(private readonly storageService = new StorageService()) {}

  public async listRecipes(): Promise<Recipe[]> {
    return this.storageService.readRecipes();
  }

  public async getRecipeById(id: string): Promise<Recipe | null> {
    const recipes = await this.storageService.readRecipes();
    return recipes.find((recipe) => recipe.id === id) ?? null;
  }

  public async addRecipe(input: RecipeInput): Promise<Recipe> {
    this.validateRecipeInput(input);

    const now = new Date().toISOString();
    const recipe: Recipe = {
      id: generateRecipeId(),
      ...input,
      createdAt: now,
      updatedAt: now
    };

    const recipes = await this.storageService.readRecipes();
    recipes.push(recipe);
    await this.storageService.writeRecipes(recipes);
    return recipe;
  }

  public async addRecipes(inputs: RecipeInput[]): Promise<Recipe[]> {
    const recipes = await this.storageService.readRecipes();
    const now = new Date().toISOString();
    const createdRecipes = inputs.map((input) => {
      this.validateRecipeInput(input);
      return {
        id: generateRecipeId(),
        ...input,
        createdAt: now,
        updatedAt: now
      };
    });

    await this.storageService.writeRecipes([...recipes, ...createdRecipes]);
    return createdRecipes;
  }

  public async updateRecipe(id: string, update: RecipeUpdate): Promise<Recipe> {
    const recipes = await this.storageService.readRecipes();
    const index = recipes.findIndex((recipe) => recipe.id === id);

    if (index === -1) {
      throw new RecipeCliError(`未找到 ID 为 ${id} 的食谱。`);
    }

    const updatedRecipe: Recipe = {
      ...recipes[index],
      ...update,
      updatedAt: new Date().toISOString()
    };
    this.validateRecipeInput(updatedRecipe);

    recipes[index] = updatedRecipe;
    await this.storageService.writeRecipes(recipes);
    return updatedRecipe;
  }

  public async deleteRecipe(id: string): Promise<Recipe> {
    const recipes = await this.storageService.readRecipes();
    const recipe = recipes.find((item) => item.id === id);

    if (!recipe) {
      throw new RecipeCliError(`未找到 ID 为 ${id} 的食谱。`);
    }

    await this.storageService.writeRecipes(recipes.filter((item) => item.id !== id));
    return recipe;
  }

  public async getAllTags(): Promise<TagCount[]> {
    const recipes = await this.storageService.readRecipes();
    const counts = new Map<string, number>();

    for (const recipe of recipes) {
      for (const tag of recipe.tags) {
        counts.set(tag, (counts.get(tag) ?? 0) + 1);
      }
    }

    return [...counts.entries()]
      .map(([tag, count]) => ({ tag, count }))
      .sort((left, right) => right.count - left.count || left.tag.localeCompare(right.tag, 'zh-CN'));
  }

  public async removeTag(tag: string): Promise<number> {
    const recipes = await this.storageService.readRecipes();
    let changedCount = 0;

    const updatedRecipes = recipes.map((recipe) => {
      if (!recipe.tags.includes(tag)) {
        return recipe;
      }

      changedCount += 1;
      return {
        ...recipe,
        tags: recipe.tags.filter((item) => item !== tag),
        updatedAt: new Date().toISOString()
      };
    });

    if (changedCount > 0) {
      await this.storageService.writeRecipes(updatedRecipes);
    }

    return changedCount;
  }

  private validateRecipeInput(input: RecipeInput): void {
    if (input.title.trim().length === 0) {
      throw new RecipeCliError('食谱名称不能为空。');
    }

    if (input.description.trim().length === 0) {
      throw new RecipeCliError('食谱描述不能为空。');
    }

    if (input.ingredients.length === 0) {
      throw new RecipeCliError('至少需要添加一种食材。');
    }

    if (input.steps.length === 0) {
      throw new RecipeCliError('至少需要添加一个步骤。');
    }

    if (input.prepTime < 0 || input.cookTime < 0) {
      throw new RecipeCliError('准备时间和烹饪时间不能为负数。');
    }

    if (input.servings <= 0) {
      throw new RecipeCliError('份量必须大于 0。');
    }
  }
}

import { Difficulty, RecipeCategory } from '../constants/enums';
import { DifficultyCount, Recipe, StatsSummary, TagCount } from '../types';

export class StatsService {
  public summarize(recipes: Recipe[]): StatsSummary {
    const total = recipes.length;
    const categories = Object.values(RecipeCategory).map((category) => ({
      name: category,
      count: recipes.filter((recipe) => recipe.category === category).length
    }));

    const difficulties: DifficultyCount[] = Object.values(Difficulty).map((difficulty) => ({
      difficulty,
      count: recipes.filter((recipe) => recipe.difficulty === difficulty).length
    }));

    const tags = this.countTags(recipes);
    const prepTotal = recipes.reduce((sum, recipe) => sum + recipe.prepTime, 0);
    const cookTotal = recipes.reduce((sum, recipe) => sum + recipe.cookTime, 0);

    return {
      total,
      categories,
      tags,
      difficulties,
      averagePrepTime: total === 0 ? 0 : Math.round(prepTotal / total),
      averageCookTime: total === 0 ? 0 : Math.round(cookTotal / total),
      averageTotalTime: total === 0 ? 0 : Math.round((prepTotal + cookTotal) / total)
    };
  }

  private countTags(recipes: Recipe[]): TagCount[] {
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
}

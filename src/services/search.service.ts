import { ListFilters, Recipe } from '../types';

function normalize(value: string): string {
  return value.trim().toLocaleLowerCase('zh-CN');
}

function isFuzzyMatch(source: string, keyword: string): boolean {
  const normalizedSource = normalize(source);
  const normalizedKeyword = normalize(keyword);

  if (normalizedKeyword.length === 0) {
    return true;
  }

  if (normalizedSource.includes(normalizedKeyword)) {
    return true;
  }

  let keywordIndex = 0;
  for (const character of normalizedSource) {
    if (character === normalizedKeyword[keywordIndex]) {
      keywordIndex += 1;
    }

    if (keywordIndex === normalizedKeyword.length) {
      return true;
    }
  }

  return false;
}

export class SearchService {
  public filterRecipes(recipes: Recipe[], filters: ListFilters): Recipe[] {
    return recipes.filter((recipe) => {
      const categoryMatched = filters.category ? recipe.category === filters.category : true;
      const tagMatched = filters.tag ? recipe.tags.some((tag) => normalize(tag) === normalize(filters.tag ?? '')) : true;
      const difficultyMatched = filters.difficulty ? recipe.difficulty === filters.difficulty : true;
      const prepTimeMatched = filters.maxPrepTime !== undefined ? recipe.prepTime <= filters.maxPrepTime : true;
      return categoryMatched && tagMatched && difficultyMatched && prepTimeMatched;
    });
  }

  public searchRecipes(recipes: Recipe[], keyword: string): Recipe[] {
    const trimmedKeyword = keyword.trim();
    if (trimmedKeyword.length === 0) {
      return [];
    }

    return recipes.filter((recipe) => {
      const searchableParts = [
        recipe.title,
        recipe.description,
        recipe.category,
        recipe.difficulty,
        ...recipe.tags,
        ...recipe.ingredients.map((ingredient) => ingredient.name),
        ...recipe.steps
      ];

      return searchableParts.some((part) => isFuzzyMatch(part, trimmedKeyword));
    });
  }
}

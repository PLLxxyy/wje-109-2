export enum Difficulty {
  EASY = 'easy',
  MEDIUM = 'medium',
  HARD = 'hard'
}

export enum RecipeCategory {
  APPETIZER = 'appetizer',
  MAIN_DISH = 'main_dish',
  DESSERT = 'dessert',
  DRINK = 'drink',
  SNACK = 'snack'
}

export const DIFFICULTY_LABELS: Record<Difficulty, string> = {
  [Difficulty.EASY]: '简单',
  [Difficulty.MEDIUM]: '中等',
  [Difficulty.HARD]: '困难'
};

export const CATEGORY_LABELS: Record<RecipeCategory, string> = {
  [RecipeCategory.APPETIZER]: '前菜/凉菜',
  [RecipeCategory.MAIN_DISH]: '主菜',
  [RecipeCategory.DESSERT]: '甜点',
  [RecipeCategory.DRINK]: '饮品',
  [RecipeCategory.SNACK]: '小吃'
};

export const DIFFICULTY_CHOICES = Object.values(Difficulty).map((value) => ({
  name: `${DIFFICULTY_LABELS[value]} (${value})`,
  value
}));

export const CATEGORY_CHOICES = Object.values(RecipeCategory).map((value) => ({
  name: `${CATEGORY_LABELS[value]} (${value})`,
  value
}));

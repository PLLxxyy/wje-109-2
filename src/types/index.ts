import { Difficulty, RecipeCategory } from '../constants/enums';

export interface Ingredient {
  name: string;
  amount: number;
  unit: string;
}

export interface Recipe {
  id: string;
  title: string;
  description: string;
  category: RecipeCategory;
  tags: string[];
  ingredients: Ingredient[];
  steps: string[];
  prepTime: number;
  cookTime: number;
  servings: number;
  difficulty: Difficulty;
  createdAt: string;
  updatedAt: string;
}

export interface Category {
  name: string;
  count: number;
}

export interface RecipeInput {
  title: string;
  description: string;
  category: RecipeCategory;
  tags: string[];
  ingredients: Ingredient[];
  steps: string[];
  prepTime: number;
  cookTime: number;
  servings: number;
  difficulty: Difficulty;
}

export type RecipeEditableField =
  | 'title'
  | 'description'
  | 'category'
  | 'difficulty'
  | 'tags'
  | 'ingredients'
  | 'steps'
  | 'time'
  | 'servings';

export type RecipeUpdate = Partial<RecipeInput>;

export interface ListFilters {
  category?: RecipeCategory;
  tag?: string;
  difficulty?: Difficulty;
  maxPrepTime?: number;
}

export interface TagCount {
  tag: string;
  count: number;
}

export interface DifficultyCount {
  difficulty: Difficulty;
  count: number;
}

export interface StatsSummary {
  total: number;
  categories: Category[];
  tags: TagCount[];
  difficulties: DifficultyCount[];
  averagePrepTime: number;
  averageCookTime: number;
  averageTotalTime: number;
}

export interface AddRecipeAnswers {
  title: string;
  description: string;
  category: RecipeCategory;
  difficulty: Difficulty;
  prepTime: number;
  cookTime: number;
  servings: number;
  tags: string;
}

export interface IngredientNameAnswer {
  name: string;
}

export interface IngredientDetailAnswers {
  amount: number;
  unit: string;
}

export interface StepAnswer {
  step: string;
}

export interface ConfirmAnswer {
  confirmed: boolean;
}

export interface EditFieldAnswer {
  field: RecipeEditableField | 'cancel';
}

export interface EditTextAnswer {
  value: string;
}

export interface EditNumberAnswer {
  value: number;
}

export interface EditCategoryAnswer {
  value: RecipeCategory;
}

export interface EditDifficultyAnswer {
  value: Difficulty;
}

export interface EditTagsAnswer {
  value: string;
}

export interface EditTimeAnswers {
  prepTime: number;
  cookTime: number;
}

export interface MainMenuAnswer {
  action: 'add' | 'list' | 'search' | 'tags' | 'stats' | 'io' | 'exit';
}

export interface ImportExportMenuAnswer {
  action: 'import' | 'exportOne' | 'exportAll' | 'back';
}

export interface FilePathAnswer {
  filePath: string;
}

export interface KeywordAnswer {
  keyword: string;
}

export interface RecipeIdAnswer {
  id: string;
}

export interface TagsMenuAnswer {
  action: 'view' | 'filter' | 'delete' | 'back';
}

export interface TagAnswer {
  tag: string;
}

export interface ListCommandOptions {
  category?: string;
  tag?: string;
  difficulty?: string;
  'max-prep-time'?: string;
}

export interface ExportCommandOptions {
  all?: boolean;
}

export interface ImportResult {
  imported: number;
  skipped: number;
}

export interface ExportResult {
  filePath: string;
  count: number;
}

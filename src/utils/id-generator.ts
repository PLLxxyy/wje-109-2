import { nanoid } from 'nanoid';

export function generateRecipeId(): string {
  return nanoid(12);
}

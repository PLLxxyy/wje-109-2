export class RecipeCliError extends Error {
  public constructor(message: string) {
    super(message);
    this.name = 'RecipeCliError';
  }
}

export function formatError(error: unknown): string {
  if (error instanceof RecipeCliError) {
    return error.message;
  }

  if (error instanceof Error) {
    return `发生异常：${error.message}`;
  }

  return '发生未知错误，请稍后重试。';
}

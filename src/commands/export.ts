import chalk from 'chalk';
import { Command } from 'commander';
import { ImportExportService } from '../services/import-export.service';
import { ExportCommandOptions } from '../types';
import { RecipeCliError } from '../utils/errors';

export async function runExportCommand(id: string | undefined, options: ExportCommandOptions = {}): Promise<void> {
  const importExportService = new ImportExportService();

  if (options.all) {
    const result = await importExportService.exportAllRecipes();
    console.log(chalk.green(`导出完成：${result.count} 条食谱 -> ${result.filePath}`));
    return;
  }

  if (!id || id.trim().length === 0) {
    throw new RecipeCliError('请提供食谱 ID，或使用 --all 导出全部食谱。');
  }

  const result = await importExportService.exportRecipe(id.trim());
  console.log(chalk.green(`导出完成：${result.count} 条食谱 -> ${result.filePath}`));
}

export function registerExportCommand(program: Command): void {
  program
    .command('export [id]')
    .description('导出为 Markdown')
    .option('--all', '导出全部食谱')
    .action(async (id: string | undefined, options: ExportCommandOptions) => runExportCommand(id, options));
}

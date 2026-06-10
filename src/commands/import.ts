import chalk from 'chalk';
import { Command } from 'commander';
import { ImportExportService } from '../services/import-export.service';

export async function runImportCommand(filePath: string): Promise<void> {
  const importExportService = new ImportExportService();
  const result = await importExportService.importMarkdown(filePath);
  console.log(chalk.green(`导入完成：成功 ${result.imported} 条，跳过 ${result.skipped} 条。`));
}

export function registerImportCommand(program: Command): void {
  program
    .command('import <file>')
    .description('从 Markdown 导入食谱')
    .action(async (filePath: string) => runImportCommand(filePath));
}

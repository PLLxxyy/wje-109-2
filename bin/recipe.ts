#!/usr/bin/env ts-node
import chalk from 'chalk';
import { Command } from 'commander';
import inquirer from 'inquirer';
import { registerAddCommand, runAddCommand } from '../src/commands/add';
import { registerDeleteCommand } from '../src/commands/delete';
import { registerEditCommand } from '../src/commands/edit';
import { registerExportCommand, runExportCommand } from '../src/commands/export';
import { registerImportCommand, runImportCommand } from '../src/commands/import';
import { registerListCommand, runListCommand } from '../src/commands/list';
import { registerSearchCommand, runSearchCommand } from '../src/commands/search';
import { registerShowCommand } from '../src/commands/show';
import { registerStatsCommand, runStatsCommand } from '../src/commands/stats';
import { registerTagsCommand, runTagsCommand } from '../src/commands/tags';
import { StorageService } from '../src/services/storage.service';
import {
  FilePathAnswer,
  ImportExportMenuAnswer,
  KeywordAnswer,
  MainMenuAnswer,
  RecipeIdAnswer
} from '../src/types';
import { formatError } from '../src/utils/errors';

function printWelcome(): void {
  console.log(chalk.cyan.bold(`
  ____           _              ____ _     ___
 |  _ \\ ___  ___(_)_ __   ___  / ___| |   |_ _|
 | |_) / _ \\/ __| | '_ \\ / _ \\| |   | |    | |
 |  _ <  __/ (__| | |_) |  __/| |___| |___ | |
 |_| \\_\\___|\\___|_| .__/ \\___| \\____|_____|___|
                  |_|
`));
  console.log(chalk.green('欢迎使用 CLI食谱管理器\n'));
}

async function promptForKeyword(): Promise<string> {
  const answer = await inquirer.prompt<KeywordAnswer>([
    {
      type: 'input',
      name: 'keyword',
      message: '请输入搜索关键词：',
      validate: (value: string) => value.trim().length > 0 ? true : '搜索关键词不能为空。'
    }
  ]);

  return answer.keyword.trim();
}

async function promptForFilePath(message: string): Promise<string> {
  const answer = await inquirer.prompt<FilePathAnswer>([
    {
      type: 'input',
      name: 'filePath',
      message,
      validate: (value: string) => value.trim().length > 0 ? true : '文件路径不能为空。'
    }
  ]);

  return answer.filePath.trim();
}

async function promptForRecipeId(message: string): Promise<string> {
  const answer = await inquirer.prompt<RecipeIdAnswer>([
    {
      type: 'input',
      name: 'id',
      message,
      validate: (value: string) => value.trim().length > 0 ? true : '食谱 ID 不能为空。'
    }
  ]);

  return answer.id.trim();
}

async function runImportExportMenu(): Promise<void> {
  while (true) {
    const answer = await inquirer.prompt<ImportExportMenuAnswer>([
      {
        type: 'list',
        name: 'action',
        message: '导入/导出：',
        choices: [
          { name: '从 Markdown 导入', value: 'import' },
          { name: '导出单个食谱', value: 'exportOne' },
          { name: '导出全部食谱', value: 'exportAll' },
          { name: '返回', value: 'back' }
        ]
      }
    ]);

    if (answer.action === 'back') {
      return;
    }

    try {
      if (answer.action === 'import') {
        await runImportCommand(await promptForFilePath('Markdown 文件路径：'));
      }

      if (answer.action === 'exportOne') {
        await runExportCommand(await promptForRecipeId('食谱 ID：'));
      }

      if (answer.action === 'exportAll') {
        await runExportCommand(undefined, { all: true });
      }
    } catch (error) {
      console.error(chalk.red(formatError(error)));
    }
  }
}

async function runMainMenu(): Promise<void> {
  await new StorageService().ensureStorage();
  printWelcome();

  while (true) {
    const answer = await inquirer.prompt<MainMenuAnswer>([
      {
        type: 'list',
        name: 'action',
        message: '请选择操作：',
        choices: [
          { name: '添加食谱', value: 'add' },
          { name: '查看所有食谱', value: 'list' },
          { name: '搜索食谱', value: 'search' },
          { name: '标签管理', value: 'tags' },
          { name: '食谱统计', value: 'stats' },
          { name: '导入/导出', value: 'io' },
          { name: '退出', value: 'exit' }
        ]
      }
    ]);

    if (answer.action === 'exit') {
      console.log(chalk.gray('再见。'));
      return;
    }

    try {
      if (answer.action === 'add') {
        await runAddCommand();
      }

      if (answer.action === 'list') {
        await runListCommand();
      }

      if (answer.action === 'search') {
        await runSearchCommand(await promptForKeyword());
      }

      if (answer.action === 'tags') {
        await runTagsCommand();
      }

      if (answer.action === 'stats') {
        await runStatsCommand();
      }

      if (answer.action === 'io') {
        await runImportExportMenu();
      }
    } catch (error) {
      console.error(chalk.red(formatError(error)));
    }

    console.log('');
  }
}

const program = new Command();

program
  .name('recipe')
  .description('CLI食谱管理器')
  .version('1.0.0')
  .showHelpAfterError()
  .action(async () => runMainMenu());

registerAddCommand(program);
registerListCommand(program);
registerShowCommand(program);
registerEditCommand(program);
registerDeleteCommand(program);
registerSearchCommand(program);
registerImportCommand(program);
registerExportCommand(program);
registerStatsCommand(program);
registerTagsCommand(program);

program.parseAsync(process.argv).catch((error: unknown) => {
  console.error(chalk.red(formatError(error)));
  process.exitCode = 1;
});

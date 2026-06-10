# CLI食谱管理器

一个基于 Node.js + TypeScript 的命令行食谱管理工具，用于创建、检索、维护、导入导出家庭食谱。

## 功能特性

- 交互式主菜单，直接运行 `recipe` 即可进入。
- 添加、查看、编辑、删除食谱，所有 CRUD 操作持久化到 JSON 文件。
- 按分类、标签筛选食谱。
- 支持名称、描述、食材、步骤、标签的中文模糊搜索。
- 支持 Markdown 导入和导出，可导出单个食谱或全部食谱。
- 标签管理：查看标签、按标签筛选、从所有食谱中删除标签。
- 食谱统计：总数、分类分布、难度分布、平均耗时、ASCII 标签词云。
- 中文友好的输入校验和错误提示。

## 安装方法

```bash
git clone <repo-url>
cd wjerecipecli
npm install
npm run build
npm link
```

默认数据文件位于 `~/.recipe-cli/recipes.json`。需要临时指定数据文件时，可设置 `RECIPE_CLI_DATA_FILE=/path/to/recipes.json`。

## 使用说明

```bash
# 启动交互式主菜单
recipe

# 交互式添加食谱
recipe add

# 列出全部食谱
recipe list

# 按分类筛选
recipe list --category main_dish

# 按标签筛选
recipe list --tag 快手菜

# 查看详情
recipe show <id>

# 编辑单个字段
recipe edit <id>

# 删除食谱，删除前二次确认
recipe delete <id>

# 搜索名称、描述、食材、步骤或标签
recipe search 番茄

# 从 Markdown 导入
recipe import ./my-recipes.md

# 导出单个食谱到当前目录
recipe export <id>

# 导出全部食谱到当前目录
recipe export --all

# 查看统计信息
recipe stats

# 标签管理菜单
recipe tags
```

## 数据模型

`Recipe` 表示一道食谱，包含 `id`、`title`、`description`、`category`、`tags`、`ingredients`、`steps`、`prepTime`、`cookTime`、`servings`、`difficulty`、`createdAt`、`updatedAt`。

`Ingredient` 表示食材，包含 `name`、`amount`、`unit`。其中 `amount` 为数字，遇到“适量”这类用量时可使用 `0`，并将 `unit` 设置为 `适量`。

## 文件结构

```text
wjerecipecli/
├── package.json
├── tsconfig.json
├── bin/
│   └── recipe.ts
├── src/
│   ├── commands/
│   │   ├── add.ts
│   │   ├── list.ts
│   │   ├── show.ts
│   │   ├── edit.ts
│   │   ├── delete.ts
│   │   ├── search.ts
│   │   ├── import.ts
│   │   ├── export.ts
│   │   ├── stats.ts
│   │   └── tags.ts
│   ├── models/
│   │   ├── recipe.ts
│   │   └── ingredient.ts
│   ├── services/
│   │   ├── recipe.service.ts
│   │   ├── storage.service.ts
│   │   ├── search.service.ts
│   │   ├── import-export.service.ts
│   │   └── stats.service.ts
│   ├── prompts/
│   │   ├── add-prompts.ts
│   │   ├── edit-prompts.ts
│   │   └── confirm-prompts.ts
│   ├── utils/
│   │   ├── table-formatter.ts
│   │   ├── markdown.ts
│   │   ├── id-generator.ts
│   │   └── errors.ts
│   ├── constants/
│   │   ├── enums.ts
│   │   └── defaults.ts
│   └── types/
│       └── index.ts
├── test-data/
│   └── sample-recipes.json
└── README.md
```

## 技术栈

- Node.js >= 16
- TypeScript 5
- Commander.js 11
- Inquirer.js 8
- Chalk 4
- nanoid 3
- marked 9

## Markdown导入格式

每个食谱以 `# ` 一级标题开头，各字段使用二级标题。多个食谱之间用 `---` 分隔。

```markdown
# 番茄炒蛋

## 描述
经典家常菜，简单易做

## 分类
main_dish

## 难度
easy

## 标签
快手菜, 家常菜, 新手友好

## 食材
- 番茄 2 个
- 鸡蛋 3 个
- 盐 5 克

## 步骤
1. 鸡蛋打散加少许盐搅匀
2. 番茄切块
3. 热锅凉油炒鸡蛋盛出

## 时间
- 准备时间：5分钟
- 烹饪时间：10分钟

## 份量
2人份
```

可用分类：`appetizer`、`main_dish`、`dessert`、`drink`、`snack`。

可用难度：`easy`、`medium`、`hard`。

## 许可协议

MIT

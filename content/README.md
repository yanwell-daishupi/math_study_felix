# 题库内容源目录（Git Single Source of Truth）

本目录是「数理图鉴」题库的唯一权威源文件目录，使用纯文本 YAML 管理，构建后自动编译为 SQLite 数据库（`content.db`）及增量同步补丁供自建服务器与 iPad Capacitor 端离线同步。

## 目录结构

- `questions/ch01.yaml ~ ch29.yaml`：按人教版 29 章拆分的题目文件
- `papers/book-exams.yaml`：套卷配置文件（仅引用不可变题目 `id`）
- `taxonomy.yaml`：受控考点/模型标签词表
- `assets/`：静态几何配图目录（如 `assets/ch12/q_ch12_0010.svg`）

## 录题与维护规则

1. **ID 不可变**：新题按本章最大编号顺延（如 `q_ch01_0010`），严禁修改或复用已有 ID。
2. **严禁硬删已发布题**：题目如废弃，请将 `status` 改为 `deprecated` 并递增 `version`，确保 iPad 端已有错题记录不受影响。
3. **修改题目内容**：修改题干、选项、答案或解析后，请递增 `version` 并更新 `updatedAt`。
4. **LaTeX 写法**：YAML 中写**单反斜杠**即可（例如 `'$-\frac{1}{2}$'`），不要写双反斜杠。
5. **难度分级（1~5）**：
   - `1` 入门 / `2` 基础 / `3` 中档（对应原 medium）/ `4` 拔高（对应原 hard）/ `5` 压轴拓展

## 常用本地工具命令

```bash
# 1. 校验全库（Schema + KaTeX 公式语法 + 引用完整性 + 查重）
npm run qb:validate

# 2. 查看 29 章 × 5 难度覆盖度体检报告
npm run qb:stats

# 3. 构建版本化 SQLite 数据库、增量补丁、manifest.json 与 App 离线种子库
npm run qb:build
```

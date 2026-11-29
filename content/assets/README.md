# 题目静态配图目录

将几何/函数静态配图（推荐轻量化 `.svg`）按章节放入本目录，例如：

- `content/assets/ch12/q_ch12_0010.svg`

在对应题目 YAML 中引用：

```yaml
figure:
  type: svg
  path: ch12/q_ch12_0010.svg
  alt: 含公共边的全等三角形示意图
```

运行 `npm run qb:build` 时会自动按内容哈希打包至 `dist-qb/assets/`，iPad 同步时按需增量下载并离线缓存，无需重新打包 Xcode 工程。

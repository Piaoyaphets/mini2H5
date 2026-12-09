# 弧形卡片廊

公开页面是 https://piaoyaphets.github.io/mini2H5/gallery/ 。源码在这个 `app/` 目录，构建结果写到上一级，给 GitHub Pages 直接当静态文件用。

一条固定的弧形走廊，左右墙上挂着六张卡片。WASD 走动，鼠标转向，点开一张看大图和一句说明。卡片记在这台浏览器里，刷新后还在。

改卡片内容：编辑 `src/data/cards.ts`，把 `CATALOG_VERSION` 加一。画廊仍是这六张，没有后台，也不会往下生成新的廊。

```bash
npm install
npm run build
```

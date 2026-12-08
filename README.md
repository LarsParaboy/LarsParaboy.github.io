# Lars.Dev — 科技风个人博客

一个纯静态、零依赖的个人博客网站，支持 GitHub Pages 免费托管。

## 功能

- 科技暗黑风视觉 + 明亮的浅色主题切换
- 首页 / 文章归档 / 文章详情 / 关于我 四个页面
- 文章搜索、标签筛选、目录导航、上一篇/下一篇
- 响应式布局、粒子背景、打字机动画、阅读进度条

## 本地预览

直接用浏览器打开 `index.html` 即可。或在当前目录启动静态服务器：

```bash
python -m http.server 8000
```

然后访问 http://localhost:8000

## 修改内容

- 文章数据集中在 `js/main.js` 顶部的 `posts` 数组，按同样格式添加即可。
- 网站配色在 `css/style.css` 顶部的 CSS 变量中调整。
- 姓名、邮箱、社交链接在各 HTML 文件中搜索 `Lars`、`hello@example.com`、`github.com` 替换。

## 部署到 GitHub Pages

1. 新建公开仓库，推荐命名为 `username.github.io`。
2. 把本目录所有文件上传到仓库根目录。
3. 仓库 Settings → Pages → Source 选择 `main` 分支。
4. 访问 `https://username.github.io`。

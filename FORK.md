# Fork 维护记录

本仓库的 `main` 保存本地定制。`origin` 指向 [elonnzhang/x-minimal](https://github.com/elonnzhang/x-minimal)，`upstream` 指向 [os6/x-minimal](https://github.com/os6/x-minimal)。最近合入的上游基线为 [`c64623e`（1.0.4）](https://github.com/os6/x-minimal/commit/c64623e37ec3e8d42aa043630442c7acd783d995)。

## 2026-11-30 · 相对上游基线的改动

| 改动 | 合并上游时需要保留的行为 | 主要文件 |
| --- | --- | --- |
| 本机字体栈 | Tune → Look → **font family** 可输入最多 6 个本机字体名，用逗号分隔，逐字形回退到系统 sans。正文选择 `post font = sans`、界面细节选择 `details font = sans` 时分别生效。编辑时可预览，Enter 保存，Esc 取消，清空或重置恢复默认。字体输入不触发用户搜索，问题报告仅记录是否设置过字体。 | `lib/settings.ts`、`entrypoints/x.content/{ui,index,capture}.ts` |
| 时间线宽度 | 经典版 X 的 **timeline width** 默认 640px。滑块范围为 60%–100%，步长 5%，拖动预览、松手保存。在显示侧栏的桌面布局中，百分比以原列左边缘到窗口右边缘的空间计算，调宽只向右扩展。聊天、设置、分析页及对话框各用自己的宽度。 | `lib/settings.ts`、`entrypoints/x.content/{ui,index}.ts`、`classic.css` |
| 正文行宽 | **line width** 独立于时间线宽度。经典版的首页、搜索、书签和个人页可选 `reading`（31em）或 `full`。详情页评论及其译文用足头像旁的空间，评论内的引用卡片遵循行宽设置。通知列表和从“新帖”进入的 `/i/timeline` 使用可用宽度，引用文字在卡片内换行。 | `lib/settings.ts`、`entrypoints/x.content/{ui,index}.ts`、`base.css`、`classic.css` |
| 多语言换行与翻译 | 正文优先填满当前行。标有中日韩语言的正文两端对齐，段尾和手动换行保留自然长度。带语言标记的英文等正文可按词典断词，链接和代码保留原样。译文携带完整的目标语言标签，译文中的网址允许折行。含反引号代码的帖子在格式化时保留 `<br>`。 | `entrypoints/x.content/base.css`、`classic.css`、`index.ts` |
| 详情页回复框 | 保留 104px 最小高度，失去焦点后仍可随收件人提示和多行草稿增高，避免工具栏及“回复”按钮底部被裁掉。 | `entrypoints/x.content/classic.css` |
| 自己帖子的 ⋯ 菜单 | 隐藏动作行浏览量时跳过 `role="menuitem"` 的 `/analytics` 链接。X 的菜单也包在 `role="group"` 里，误隐藏“查看帖子分析”会连同整个菜单一起隐藏，只剩一个挡住后续点击的空框。（2026-12-01） | `entrypoints/x.content/index.ts` |
| 使用说明与回归测试 | `README.md` 的 Look 表记录三个设置。浏览器回归测试覆盖详情页评论、译文、引用卡片、两个通知入口，以及回到普通信息流后 `reading` / `full` 的切换。 | `README.md`、`tests/reply-width.ts` |

## 同步上游

从 fork 新克隆仓库时，`origin` 已指向 fork。首次配置上游可运行 `git remote add upstream https://github.com/os6/x-minimal.git`。在已配置的仓库中，用 `git remote -v` 确认地址。

在工作区干净时，先更新本地 `main` 并查看上游的新提交：

```sh
git switch main
git pull --ff-only origin main
git fetch upstream
git log --oneline main..upstream/main
```

有新提交时运行 `git merge upstream/main`。如遇冲突，对照上表核对字体、行宽与路由规则；若上游已提供等效实现，复用上游实现并更新对应条目。合并后的验证命令为：

```sh
bun install --frozen-lockfile
bun run check
bun tests/reply-width.ts
bun run build
```

浏览器测试需要 Playwright Chromium（`bunx playwright install chromium`），也可用 `CHROMIUM_PATH` 指向已安装的 Chrome 可执行文件。当前 CI 执行 `bun run check` 和 `bun run build`，浏览器测试需单独运行。

验证通过后，用 `git rev-parse --short upstream/main` 更新本文首段的基线，记下本次同步日期及保留、合并或移除的定制，提交记录后运行 `git push origin main`。随时可用 `git diff --stat upstream/main...main` 查看 fork 从共同祖先起的改动。

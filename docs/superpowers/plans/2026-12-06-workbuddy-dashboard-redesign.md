# WorkBuddy Dashboard Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 对 Codex 仪表盘做全站 WorkBuddy 风格重塑，同时冻结 Codex 生态页现有主题色。

**Architecture:** 保持 React、Tailwind、Lucide 和现有路由不变。通过壳层专用 CSS 变量、统一字体/间距、通用组件样式和页面结构标记完成视觉升级；Codex 生态页通过页面级标记和测试锁定原有语义色。

**Tech Stack:** React 19、TypeScript、Vite、Tailwind 3、Vitest、Testing Library、Lucide、Inter。

**Spec:** `docs/superpowers/specs/2026-12-06-workbuddy-dashboard-redesign.md`

## Global Constraints

- 不修改现有 `theme.css` 语义色值。
- Codex 生态页保持当前明暗表面、状态色和图表语义色。
- 不改变路由、功能、API 和数据口径。
- 桌面点击目标不小于 28px，移动端不小于 44px。
- 键盘焦点必须可见，正文对比度不小于 4.5:1。
- 不引入新 UI 依赖或字体包。
- `unslop` 采用 CC BY 4.0，交付文档保留 Damir Sokolovsky 署名。

---

### Task 1: 壳层视觉契约

**Files:**
- Modify: `client/src/components/Layout.tsx`
- Test: `client/src/components/__tests__/Sidebar.test.tsx`

**Interfaces:**
- Consumes: `Layout`, `Sidebar`
- Produces: `data-visual-system="workbuddy"` shell marker; Sidebar `data-visual-system="workbuddy"`

- [ ] **Step 1: Write a failing Sidebar marker test**

```tsx
it("marks the shell with the WorkBuddy visual system", () => {
  renderSidebar(true);
  expect(screen.getByRole("complementary")).toHaveAttribute(
    "data-visual-system",
    "workbuddy"
  );
});
```

- [ ] **Step 2: Run the test**

Run: `npm test -- --run src/components/__tests__/Sidebar.test.tsx`
Expected: FAIL because `data-visual-system` is missing.

- [ ] **Step 3: Add the marker**

```tsx
<aside
  data-visual-system="workbuddy"
  className="dashboard-sidebar fixed left-0 top-0 bottom-0 ..."
>
```

- [ ] **Step 4: Run the test**

Run: `npm test -- --run src/components/__tests__/Sidebar.test.tsx`
Expected: PASS.

- [ ] **Step 5: Commit**

```powershell
git add client/src/components/Layout.tsx client/src/components/Sidebar.tsx client/src/components/__tests__/Sidebar.test.tsx
git commit -m "[codex] test: define WorkBuddy shell contract"
```

### Task 2: 壳层字体、间距与表面

**Files:**
- Modify: `client/tailwind.config.js`
- Modify: `client/src/index.css`
- Modify: `client/src/components/Layout.tsx`

**Interfaces:**
- Consumes: existing Tailwind CSS variables
- Produces: `.dashboard-shell`, `.dashboard-sidebar`, `.dashboard-content` style classes

- [ ] **Step 1: Add the CJK-first font stack**

```js
fontFamily: {
  sans: [
    "Inter",
    "PingFang SC",
    "Microsoft YaHei UI",
    "Segoe UI Variable",
    "sans-serif",
  ],
  mono: ["JetBrains Mono", "Fira Code", "Consolas", "monospace"],
},
```

- [ ] **Step 2: Add shell variables and spacing in `index.css`**

```css
:root {
  --shell-bg: rgb(var(--c-b-surface-0));
  --shell-sidebar: rgb(var(--c-b-surface-1));
  --shell-content-max: 1600px;
}

html.light {
  --shell-bg: 238 244 255;
  --shell-sidebar: 234 242 255;
}

.dashboard-shell {
  background: var(--shell-bg);
  font-feature-settings: "cv02" 1, "cv03" 1, "cv04" 1, "cv11" 1;
}

.dashboard-content {
  width: 100%;
  max-width: var(--shell-content-max);
  margin-inline: auto;
  padding: 24px;
}

@media (min-width: 1024px) {
  .dashboard-content {
    padding: 32px;
  }
}

@media (max-width: 639px) {
  .dashboard-content {
    padding: 20px;
  }
}
```

- [ ] **Step 3: Apply the shell and content classes**

```tsx
<div className="dashboard-shell min-h-screen">
  ...
  <main
    className="dashboard-main min-h-screen min-w-0 outline-none"
    style={{
      marginLeft: collapsed ? "4.25rem" : "16rem",
      width: collapsed ? "calc(100% - 4.25rem)" : "calc(100% - 16rem)",
    }}
  >
    <div className="dashboard-content overflow-x-clip">
      <Outlet />
    </div>
  </main>
</div>
```

- [ ] **Step 4: Run focused checks**

Run: `npm run typecheck`
Run: `npm test -- --run src/components/__tests__/Sidebar.test.tsx`
Expected: PASS.

- [ ] **Step 5: Commit**

```powershell
git add client/tailwind.config.js client/src/index.css client/src/components/Layout.tsx
git commit -m "[codex] feat: add WorkBuddy shell tokens and layout"
```

### Task 3: 侧栏层级与导航密度

**Files:**
- Modify: `client/src/components/Sidebar.tsx`
- Modify: `client/src/index.css`
- Test: `client/src/components/__tests__/Sidebar.test.tsx`

**Interfaces:**
- Consumes: `.dashboard-sidebar`
- Produces: 256px expanded rail, 44px navigation rows, 15px labels, quiet active state

- [ ] **Step 1: Add a failing navigation class test**

```tsx
it("uses the WorkBuddy navigation row", () => {
  renderSidebar(true);
  const dashboard = screen.getByRole("link", { name: "Dashboard" });
  expect(dashboard).toHaveClass("min-h-11");
  expect(dashboard).toHaveClass("text-[15px]");
});
```

- [ ] **Step 2: Run the test**

Run: `npm test -- --run src/components/__tests__/Sidebar.test.tsx`
Expected: FAIL because the classes are absent.

- [ ] **Step 3: Restyle the sidebar**

```tsx
<aside
  data-visual-system="workbuddy"
  className={`dashboard-sidebar fixed left-0 top-0 bottom-0 z-30 flex flex-col overflow-hidden border-r border-[rgb(205_220_241/0.72)] bg-[rgb(234_242_255)] transition-[width] duration-200 dark:border-border dark:bg-surface-1 ${
    collapsed ? "w-[4.25rem]" : "w-64"
  }`}
>
```

```tsx
className={({ isActive }) =>
  `relative flex min-h-11 items-center gap-3 rounded-[12px] px-3.5 py-2 text-[15px] font-medium transition-colors duration-150 ${
    isActive
      ? "bg-[rgb(219_234_255)] text-[rgb(27_55_91)] dark:bg-accent/15 dark:text-accent"
      : "border border-transparent text-[rgb(61_79_104)] hover:bg-[rgb(226_238_255)] hover:text-[rgb(28_52_84)] dark:text-gray-400 dark:hover:bg-surface-3 dark:hover:text-gray-200"
  }`
}
```

- [ ] **Step 4: Flatten sidebar utility controls**

```tsx
<div className="px-3 pb-2">
  <Select<SupportedLanguage> ... />
</div>
```

Use quiet row buttons for theme and collapse:

```tsx
className="dashboard-sidebar-action flex min-h-10 w-full items-center gap-3 rounded-[10px] px-3 text-[13px] font-medium text-[rgb(61_79_104)] transition-colors hover:bg-[rgb(226_238_255)]"
```

- [ ] **Step 5: Run tests**

Run: `npm test -- --run src/components/__tests__/Sidebar.test.tsx`
Expected: PASS.

- [ ] **Step 6: Commit**

```powershell
git add client/src/components/Sidebar.tsx client/src/index.css client/src/components/__tests__/Sidebar.test.tsx
git commit -m "[codex] feat: restyle sidebar after WorkBuddy"
```

### Task 4: 全站通用组件视觉

**Files:**
- Modify: `client/src/index.css`

**Interfaces:**
- Consumes: `.card`, `.btn-primary`, `.btn-ghost`, `.input`, `.badge`
- Produces: unified 10/14/16px radii and 36px controls

- [ ] **Step 1: Update common component styles**

```css
.card {
  @apply rounded-[14px] border-border bg-surface-1;
}

.card-hover {
  @apply card transition-colors duration-150 hover:border-border-light hover:bg-surface-2;
}

.btn-primary {
  @apply inline-flex min-h-9 items-center justify-center gap-2 rounded-[10px] bg-accent px-4 py-2 text-sm font-medium text-white transition-colors duration-150 hover:bg-accent-hover;
}

.btn-ghost {
  @apply inline-flex min-h-9 items-center justify-center gap-2 rounded-[10px] px-3 py-1.5 text-sm text-gray-400 transition-colors duration-150 hover:bg-surface-3 hover:text-gray-100;
}

.input {
  @apply min-h-10 rounded-[10px] border border-border bg-surface-1 px-3 py-2 text-sm text-gray-200 transition-colors placeholder:text-gray-500 focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20;
}

.badge {
  @apply inline-flex items-center gap-1.5 whitespace-nowrap rounded-[8px] border px-2.5 py-1 text-xs font-medium;
}
```

- [ ] **Step 2: Add page heading rhythm**

```css
.dashboard-content h1 {
  font-size: 1.5rem;
  line-height: 1.25;
  font-weight: 600;
  letter-spacing: -0.015em;
}

.dashboard-content h2 {
  font-size: 1rem;
  line-height: 1.4;
  font-weight: 600;
}

.dashboard-content h3 {
  font-size: 0.9375rem;
  line-height: 1.45;
  font-weight: 600;
}

.dashboard-content p,
.dashboard-content input,
.dashboard-content button,
.dashboard-content table {
  font-variant-numeric: tabular-nums;
}
```

- [ ] **Step 3: Remove non-functional transition-all from common classes**

Replace `.card-hover` catch-all transitions with `transition-colors`; keep behavior-specific transitions elsewhere.

- [ ] **Step 4: Run tests and build**

Run: `npm test -- --run src/pages/__tests__/screens.snapshot.test.tsx`
Run: `npm run build`
Expected: PASS. Update snapshots only if class-name changes are the sole difference.

- [ ] **Step 5: Commit**

```powershell
git add client/src/index.css client/src/pages/__tests__/__snapshots__/screens.snapshot.test.tsx.snap
git commit -m "[codex] feat: unify dashboard component visuals"
```

### Task 5: Codex 生态页颜色冻结

**Files:**
- Modify: `client/src/pages/CodexEcosystem.tsx`
- Test: `client/src/pages/__tests__/CodexEcosystem.test.tsx`

**Interfaces:**
- Consumes: existing `theme.css` tokens
- Produces: `data-theme-preserved="true"` page marker

- [ ] **Step 1: Add the failing test**

```tsx
it("marks the Codex ecosystem page as theme-preserved", () => {
  const { container } = render(<CodexEcosystem />);
  expect(
    container.querySelector('[data-theme-preserved="true"]')
  ).toBeInTheDocument();
});
```

- [ ] **Step 2: Run the test**

Run: `npm test -- --run src/pages/__tests__/CodexEcosystem.test.tsx`
Expected: FAIL because the marker is missing.

- [ ] **Step 3: Add the page marker**

```tsx
<div
  data-theme-preserved="true"
  className="codex-ecosystem-page space-y-8"
>
```

- [ ] **Step 4: Add the color guard**

In `index.css` add a comment-only guard next to the page class:

```css
/*
 * Codex ecosystem intentionally keeps the semantic colors from theme.css.
 * Do not move WorkBuddy surface colors into this page scope.
 */
```

- [ ] **Step 5: Run tests**

Run: `npm test -- --run src/pages/__tests__/CodexEcosystem.test.tsx`
Expected: PASS.

- [ ] **Step 6: Commit**

```powershell
git add client/src/pages/CodexEcosystem.tsx client/src/pages/__tests__/CodexEcosystem.test.tsx client/src/index.css
git commit -m "[codex] test: preserve Codex ecosystem theme colors"
```

### Task 6: 分页视觉收口

**Files:**
- Modify: page roots under `client/src/pages/*.tsx`
- Modify only root spacing/heading classes; no behavior changes

**Interfaces:**
- Consumes: `.dashboard-content`
- Produces: consistent page top spacing, headings, and card gaps

- [ ] **Step 1: Normalize page root stacks**

Use this shape on each page root:

```tsx
<div className="dashboard-page space-y-8">
```

Keep page-specific columns and grids unchanged.

- [ ] **Step 2: Normalize page actions**

Use:

```tsx
<div className="flex flex-wrap items-start justify-between gap-4">
```

and keep existing controls.

- [ ] **Step 3: Verify no content or route change**

Run: `git diff -- client/src/pages`
Expected: class-only changes.

- [ ] **Step 4: Run focused tests**

Run: `npm test -- --run src/pages/__tests__/screens.snapshot.test.tsx`
Expected: PASS after snapshot update.

- [ ] **Step 5: Commit**

```powershell
git add client/src/pages
git commit -m "[codex] feat: normalize dashboard page rhythm"
```

### Task 7: 全量验证与视觉证据

**Files:**
- Create: `artifacts/ui-workbuddy-desktop-light.png`
- Create: `artifacts/ui-workbuddy-codex-light.png`
- Create: `artifacts/ui-workbuddy-mobile-light.png`

**Interfaces:**
- Consumes: built dashboard at `http://127.0.0.1:4820/`
- Produces: verified screenshots and test evidence

- [ ] **Step 1: Run the full frontend checks**

Run: `npm test`
Run: `npm run typecheck`
Run: `npm run build`
Expected: all pass.

- [ ] **Step 2: Deploy the build**

Replace the project’s rebuildable cache, then use the existing deployment script:

```powershell
robocopy.exe "D:\20日常辅助应用\2010AI类\201013Codex\Codex_xm\107_Code_kanban\source\client\dist" "D:\20日常辅助应用\2010AI类\201013Codex\Codex_xm\107_Code_kanban\cached-dist" /MIR /R:1 /W:1 /NFL /NDL /NJH /NJS /NP
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "D:\20日常辅助应用\2010AI类\201013Codex\Codex_xm\107_Code_kanban\scripts\restore-light-theme.ps1"
```

Expected: Robocopy exit code below 8 and `restore-light-theme.ps1` exits 0.

- [ ] **Step 3: Capture Chrome screenshots**

Use `C:\Users\56211\bin\ab.ps1 debug --headless`, connect agent-browser to the returned CDP port, and capture:

```text
artifacts/ui-workbuddy-desktop-light.png
artifacts/ui-workbuddy-codex-light.png
artifacts/ui-workbuddy-mobile-light.png
```

- [ ] **Step 4: Compare Codex page colors**

Inspect computed CSS variables before and after for:

```text
--c-b-surface-0
--c-b-surface-1
--c-b-surface-2
--c-b-accent
--c-ch-text
```

Expected: unchanged.

- [ ] **Step 5: Commit**

```powershell
git add artifacts/ui-workbuddy-desktop-light.png artifacts/ui-workbuddy-codex-light.png artifacts/ui-workbuddy-mobile-light.png
git commit -m "[codex] test: capture WorkBuddy redesign evidence"
```

## Self-Review

- Spec coverage: shell, typography, sidebar, components, page rhythm, Codex color freeze and verification all map to tasks.
- Placeholder scan: deployment uses explicit `robocopy` plus `restore-light-theme.ps1`; no product code placeholder remains.
- Type consistency: no new public types or function signatures are introduced.

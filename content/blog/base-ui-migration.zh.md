---
title: "按两次 Esc，焦点回到哪里？Dory 的 Base UI 迁移记"
description: "从插件里的一个下拉框讲起，看看 Dory 如何用 Base UI 处理键盘焦点、SQL 标签滚动和主题切换，同时保留插件原有的表单行为。"
---

# 按两次 Esc，焦点回到哪里？Dory 的 Base UI 迁移记

在 Dory 的一个插件测试里，我们用键盘打开 **Edit**，在 **Notes** 对话框里选中 **Pinned**，再展开下拉列表。现在，连按两次 Esc。

第一次，列表收起，焦点回到显示 **Pinned** 的选择框。第二次，对话框关闭，焦点回到 **Edit**。这时再按 Enter，应该能重新打开对话框。

![Dory 插件测试的三个画面。第一次按 Esc 后蓝色焦点框回到 Pinned，第二次回到 Edit。](/images/blog/base-ui-escape.png)

只检查“弹窗关了没有”，很容易漏掉最后一步。焦点即使掉到了页面上，画面也差不多。直到你按下一个键，才会发现自己得伸手去拿鼠标。

从 [Dory v0.46.0](https://github.com/dorylab/dory/releases/tag/v0.46.0) 开始，桌面端和 Web 端共用的工作台，以及插件 UI 组件，都用上了 Base UI。我们保留了 shadcn/ui 组件层，把底层的 Radix 组件换成了 Base UI。迁移过程中，我们反复问自己，**用户的下一步操作还能照常进行吗？**

## 选中 Pinned，插件收到了什么？

上图里，用户看到的是 `Pinned`，插件收到的却是 `v:pinned`。切回 `All` 时，表单里应该有一个值为空字符串的 `filter` 字段。要是这个字段直接消失，插件就没法区分“清空筛选”和“没提交这个字段”。

这也是我们选择 Base UI 的一个原因。它提供选择、键盘导航和弹层定位等交互，我们可以继续用 Dory 的样式，也可以自己决定插件开发者拿到什么样的事件。

在 [Dory 的 Select 实现](https://github.com/dorylab/dory/blob/v0.46.0/packages/app-ui/src/controls.tsx)里，如果插件传入了 `name` 或 `onChange`，单选组件就会保留一个隐藏的原生 `<select>`。选项变化时，我们把原始值写进去，再让它发出可冒泡的 `change` 事件。已有插件仍然可以读取 `event.currentTarget.value`，表单也能照常提交。

[浏览器测试](https://github.com/dorylab/dory/blob/v0.46.0/packages/app-ui/test/controls.browser.mjs)会分别读取屏幕上的文字、事件来源和 `FormData`。即使下拉框看起来完全正确，后两项也可能出错。

## SQL 标签栏里藏着一个选择器

[SQL 工作台](/zh/sql-client)里的每个标签都可以拖动排序，用 Enter 或空格激活，也可以右键打开菜单。我们希望这几种操作都落在同一个元素上。

以前，菜单触发器通过 Radix 的 `asChild` 复用标签元素。现在我们用 Base UI 的 [`render` 属性](https://base-ui.com/react/handbook/composition)直接指定这个元素。下面省略了拖动和键盘事件，方便看清结构。

```tsx
<ContextMenuTrigger
  render={<div role="tab" tabIndex={0} aria-selected={isActive} />}
>
  {title}
</ContextMenuTrigger>
```

改完菜单，还有一处依赖很容易漏掉。多开几个查询，让标签排到窗口外，再新建一个标签。工作台得知道该滚动哪一层，才能把新标签带进视野。

旧代码从标签行往上查找 `[data-radix-scroll-area-viewport]`，找不到就退回父元素。换了组件，父元素仍然存在，但它未必负责滚动。现在，Dory 的 `ScrollArea` 直接通过 `viewportRef` 把滚动容器交给标签栏。新建标签时，标签栏用新标签的右边界和容器的可见宽度算出滚动距离。恢复工作区时，如果当前标签已经完整可见，就让它留在原位。

## 切换主题时，草稿还在吗？

Dory 默认仍然用蓝色。偏好紧凑布局的用户现在也可以选绿色和琥珀色。侧栏、焦点框和图表默认色会跟着主题变化，手动指定的图表颜色则会保留。

插件多了一道难题。它运行在独立的 iframe 里，工作台换了字体和配色，浏览器不会自动把这些样式传进去。重新加载插件可以让它读到新主题，却也可能丢掉用户刚输入的内容。

于是，工作台会把允许同步的颜色、字体和间距等值[发给已打开的插件](https://github.com/dorylab/dory/blob/v0.46.0/apps/web/lib/apps/theme.ts)。插件在原来的页面上应用这些值，连已经展开的菜单也能跟着换色。

我们在 Chromium、Firefox 和 WebKit 里跑了同一组[主题测试](https://github.com/dorylab/dory/blob/v0.46.0/packages/app-ui/test/theme.browser.mjs)。测试先在输入框里写下 `Keep this draft`，切换到紧凑布局，展开菜单，再切到深色模式。检查过菜单背景和高亮色之后，测试按下 Esc，回头读了一遍输入框。

那行字还在。你可以接着写。

[查看 Dory 的 Base UI 迁移代码和测试记录](https://github.com/dorylab/dory/pull/486)

---
title: "从 Radix UI 到 Base UI，我们为什么选择它作为 Dory 未来的 UI 基石"
description: "一次改动 362 个文件的迁移，为什么几乎看不出界面变化？从上万个字段中搜索，到保护未保存的连接配置，聊聊 Dory 工作台和插件为什么选择 Base UI。"
category: "Engineering"
cover: "/images/blog/base-ui-cover.png"
---

# 从 Radix UI 到 Base UI，我们为什么选择它作为 Dory 未来的 UI 基石

![纸雕风格的数据库界面分层图，展示数据表、下拉菜单、开关和底层组件。](/images/blog/base-ui-cover.png)

最近，我们做了一次规模不小的重构，将 Dory 的工作台和插件组件从 Radix UI 迁移到了 Base UI。

[这次 PR](https://github.com/dorylab/dory/pull/486) 修改了 **362 个文件**，新增 9,005 行代码，删除 11,354 行代码。

有意思的是，如果把迁移前后的 Dory 放在一起，你甚至可能看不出太大的区别。

那我们为什么要花这么多精力做这件事？

这要从我们对 Dory 未来的设想说起。

## 我们越来越在意 UI 这件事

从开发 Dory 的第一天起，我们就希望做一个足够好用、足够漂亮的[数据库客户端](/zh/sql-client)。

数据库客户端是一个很有意思的软件品类。一个开发者可能每天打开它，连续使用几个小时，甚至几年都在用同一款产品。可当我们试遍市面上主流的数据库客户端，感觉这个领域在用户体验上的进步一直比较缓慢。

我们希望 Dory 能在这方面做得更好一些。

随着项目的发展，我们开始花越来越多的时间处理一些非常具体的问题。一个下拉菜单应该如何响应键盘操作？弹窗关闭后焦点应该回到哪里？多个浮层嵌套时，按下 Esc 应该关闭哪一层？不同数据库插件之间，如何保持一致的操作体验？

![Dory 插件的键盘测试。第一次按 Esc，焦点回到 Pinned 选择框。第二次按 Esc，焦点回到 Edit 按钮。](/images/blog/base-ui-escape.png)

上图是我们的一个[插件测试](https://github.com/dorylab/dory/blob/v0.46.0/packages/app-ui/test/controls.browser.mjs)。第一次按 Esc，列表收起，焦点回到显示 **Pinned** 的选择框。第二次按 Esc，对话框关闭，焦点回到 **Edit** 按钮。再按 Enter，你就能重新打开它。

这些细节单独拿出来，似乎都不值得写进发布说明。但所有这些细节加在一起，决定了一款软件每天用起来到底舒不舒服。

也正是在这个过程中，我们开始重新审视 Dory 的底层 UI 技术选型。

## 为什么是 Base UI？

Dory 此前一直使用 shadcn/ui 和 Radix UI。我们非常喜欢这套组合。它给了我们足够的设计自由，让我们能按照自己的想法构建产品，同时省去了大量基础交互的开发工作。

这次我们保留了 shadcn/ui 组件层，把底层的交互组件换成了 Base UI。

[Base UI 团队](https://base-ui.com/react/overview/about)中有曾经参与 Radix UI 开发的成员。他们带着过去几年构建 React 底层组件的经验，重新思考了组件应该如何设计。2026 年 7 月，[shadcn/ui 将 Base UI 设为新项目的默认组件库](https://ui.shadcn.com/docs/changelog/2026-07-base-ui-default)，同时继续支持 Radix UI。

不过，真正吸引我们的，还是 Base UI 本身的一些设计。

### 01. 更完整的基础组件

如果你使用 Radix UI 开发过稍微复杂一点的应用，可能也问过这个问题。

**为什么没有 Combobox？**

对 Dory 来说，支持搜索的选择器几乎是使用频率最高的一类组件。切换数据库连接、搜索数据表、选择字段、配置图表、在 AI 对话中引用数据库对象，都会用到它。

过去，我们通常要把 Popover 和 Command 组合起来，再自己处理输入内容、选中项和键盘高亮等状态。

Base UI 直接提供了 [Combobox](https://base-ui.com/react/components/combobox) 和 [Autocomplete](https://base-ui.com/react/components/autocomplete)。其中 Combobox 支持多选和异步搜索，还可以和虚拟列表配合使用。

这对数据库客户端尤其重要。一个普通网站的下拉框可能只有十几个选项，而 Dory 面对的可能是几千张数据表、上万个字段。

想象一下，你输入 `order`，按两次方向键，准备选中 `order_items`。这时另一批搜索结果返回，列表重新排序。高亮应该跟着那张表走，还是停在原来的行号上？如果大部分行还没渲染出来，按下一个方向键时又该滚到哪里？

一个看似简单的选择器，背后需要处理的事情远比想象中多。我们很乐意让一个专业的组件库来承担更多这样的工作。

### 02. 更细致地控制复杂交互

Base UI 有一个我们非常喜欢的设计。它会告诉你，**组件的状态为什么发生了变化**。

过去我们监听一个 Dialog 的开关状态，通常会这样写。

```tsx
onOpenChange={(open) => {
  setOpen(open);
}}
```

现在，假设我们正在做一个数据库连接表单。用户刚填完 SSH 隧道、TLS 证书和各种连接参数，一不小心点到了弹窗外面。我们希望保留这几分钟的工作，同时让用户仍然可以主动关闭弹窗。

用 Base UI 的 [Dialog](https://base-ui.com/react/components/dialog)，可以在同一个回调里写清这条规则。

```tsx
onOpenChange={(open, details) => {
  if (!open && dirty && details.reason === "outside-press") {
    details.cancel();
    return;
  }
  setOpen(open);
}}
```

这里的 `dirty` 表示表单有未保存的改动。点击弹窗外部、按下 Esc、点击关闭按钮，分别对应 `outside-press`、`escape-key` 和 `close-press`。在这个例子里，我们只拦截第一种关闭请求。

Radix UI 同样可以实现这些行为，通常需要分别处理不同的事件。Base UI 把原因交给同一个回调，读代码时就能看到哪些操作会被允许。对于 Dory 这样的复杂工作台，我们非常看重这一点。

### 03. 同一个弹窗，可以有多个入口

另一个让我们很喜欢的特性是 [Multiple Triggers](https://base-ui.com/react/components/dialog#multiple-triggers)。

比如编辑数据库连接。在连接管理页面，你可以点击连接卡片上的编辑按钮，也可以右键点击卡片，从菜单中选择编辑。未来，我们还希望你能从一次连接失败的错误提示中直接打开它。

以前，我们通常会维护一组共享状态，记录当前编辑的连接、弹窗是否打开，再把操作函数传给不同的组件。

Base UI 提供了另一种方式。我们可以先为编辑弹窗创建一个共享的句柄，约定每个入口传入一个字符串类型的连接 ID。

```tsx
import { Dialog } from "@base-ui/react/dialog";

const editDialog = Dialog.createHandle<string>();
```

不同位置的按钮可以共用这个句柄，通过 `payload` 传入各自的连接 ID。

```tsx
<Dialog.Trigger handle={editDialog} payload={connection.id}>
  Edit Connection
</Dialog.Trigger>
```

弹窗只需要定义一次。下面用 `ConnectionForm` 代表 Dory 自己的连接表单。

```tsx
<Dialog.Root handle={editDialog}>
  {({ payload }) => (
    <Dialog.Portal>
      <Dialog.Backdrop />
      <Dialog.Popup>
        <Dialog.Title>Edit Connection</Dialog.Title>
        {payload !== undefined && <ConnectionForm id={payload} />}
        <Dialog.Close>Close</Dialog.Close>
      </Dialog.Popup>
    </Dialog.Portal>
  )}
</Dialog.Root>
```

这些按钮甚至可以分布在完全不同的 React 组件中。无论用户从哪里进入，表单都能拿到这一次要编辑的连接 ID。

当一个应用只有几个页面时，这种设计可能没有太大的吸引力。但当应用逐渐发展成一个拥有大量工具栏、侧边栏、右键菜单、快捷操作和独立功能模块的工作台时，这种设计就显得非常自然了。

Dory 恰好正在朝这个方向发展。

### 04. 在 Base UI 之上构建 Dory 自己的组件体系

这是我们最看重的一点。

Base UI 依然是一套 [Headless UI](https://base-ui.com/react/overview/about)。它不预设组件的视觉风格，也不强制你使用某种样式方案。组件内部的各个部分可以单独访问、组合和替换。通过 [`render`、`useRender` 和 `mergeProps`](https://base-ui.com/react/utils/use-render)，我们也能沿用同一套方式构建自己的组件。

为什么这对我们如此重要？

随着 Dory 不断发展，我们需要越来越多数据库领域特有的组件。我们希望把这些组件逐步整理成一套属于 Dory 自己的设计系统。

- `ConnectionPicker`，数据库连接选择器
- `DatabasePicker`，数据库选择器
- `TablePicker`，数据表选择器
- `ColumnPicker`，字段选择器
- `SQLPreview`，SQL 预览组件
- `ResultSet`，查询结果组件

以 `TablePicker` 为例。在 SQL Console 中，它可能是工具栏上的一个紧凑按钮。在 AI 对话中，它可能是一枚带有表名的标签。在数据导入向导中，它又可能是一个完整的表单控件。

三个地方的视觉表现完全不同，但搜索、选择、键盘导航和焦点管理应该拥有一致的体验。当我们修复其中一个交互问题时，所有使用这个组件的地方都能一起受益。

**我们希望 Base UI 成为这套设计系统的基础，让 Dory 能够持续积累自己的组件和交互体验。**

## Dory 需要为未来的插件生态做好准备

最近，我们也一直在开发 Dory 的 App Center。未来，Dory 会支持越来越多的数据源和第三方应用。不同的数据库可以拥有自己的专属界面，也可以复用 Dory 已经提供的通用能力。

这给我们带来了一个新的问题。如何让不同开发者开发的插件，看起来、用起来依然像 Dory 的一部分？

我们希望开发者为 Dory 开发一个新的数据库插件时，可以直接使用 Dory 提供的表格、选择器、菜单、弹窗和各种数据库相关组件，把精力放在如何充分发挥这个数据库的特性上。

至于深色模式、紧凑布局、键盘导航、焦点管理，以及各种基础交互，Dory 应该已经替开发者考虑好了。

这也是我们决定现在就统一底层 UI 的原因。等到几十个插件都拥有了自己的组件实现，再回头解决这些问题，成本就高得多了。

## 借着这次迁移，我们也重新打磨了 Dory 的 UI

从 [Dory v0.46.0](https://github.com/dorylab/dory/releases/tag/v0.46.0) 开始，你可以在工作台里体验到这些变化。

- 统一了 Web、Desktop 和插件使用的基础组件。
- 重新整理了 11 种主题在浅色和深色模式下的表现。
- 统一了组件的颜色、圆角和紧凑布局。
- 优化了搜索高亮、菜单键盘导航和弹窗关闭后的焦点恢复。
- 让已打开的插件实时同步工作台的配色和字体。
- 切换主题时，保留用户手动指定的图表颜色。

我们在[主题测试](https://github.com/dorylab/dory/blob/v0.46.0/packages/app-ui/test/theme.browser.mjs)里特意加了一步。先在插件输入框里写下 `Keep this draft`，再切换到紧凑布局，展开菜单，切到深色模式。检查完菜单颜色，还要回头看看那行字在不在。

有些细节，可能绝大多数用户永远都不会注意到。但我们觉得，这些事情值得做。

## 写在最后

如果你问我们，已经使用 Radix UI 的项目，有没有必要迁移到 Base UI？

我们依然认为，大部分项目完全可以继续使用 Radix UI。

对于 Dory 来说，我们需要考虑的时间更长一些。未来几年，Dory 会支持更多数据库，提供更复杂的数据分析能力、更深入的 AI 交互，以及越来越丰富的插件生态。

我们需要一套能够陪着产品一起成长的底层 UI 技术。Base UI 更完整的组件体系、更细致的交互控制、更灵活的组合方式，以及它对自定义设计系统的支持，让我们愿意把未来的 Dory 建立在它之上。

我们一直相信，一款优秀的开发者工具，除了拥有强大的功能，也应该拥有经得起长时间使用的界面和交互。

毕竟，如果一款软件要陪伴你每天工作八个小时，它理应值得我们在每一个细节上多花一点时间。

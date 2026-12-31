---
title: "Press Esc Twice: How Dory Moved to Base UI"
description: "Follow a keyboard test through Dory’s migration to Base UI, from focus and native form events in plugins to scrolling SQL tabs and switching themes mid-edit."
---

# Press Esc Twice: How Dory Moved to Base UI

One of our plugin tests starts on a button labeled **Edit**. Press Enter to open the **Notes** dialog, choose **Pinned**, then open the list again. Now press Esc twice.

The first press closes the list and returns focus to the control showing **Pinned**. The second closes the dialog and puts focus back on **Edit**. Press Enter again and you should be right back in the dialog.

![Three frames from Dory’s plugin test. After one Esc the blue focus ring returns to Pinned. After the second it returns to Edit.](/images/blog/base-ui-escape.png)

A test that only checks whether the dialog closed would miss the last part. The screen looks almost identical if focus falls back to the page. You discover the difference on your next keystroke, just as you reach for the mouse.

In [Dory v0.46.0](https://github.com/dorylab/dory/releases/tag/v0.46.0), we moved the workbench shared by Desktop and Web, along with our plugin controls, to Base UI. We kept our shadcn/ui component layer and switched the primitives underneath it from Radix to Base UI. One question kept coming up during the migration. **Can you still do the next thing you were about to do?**

## What the plugin sees when you choose Pinned

The label in the screenshot says `Pinned`. The plugin receives `v:pinned`. Choose `All` and the form should contain a field named `filter` with an empty string as its value. If the field disappears, a plugin can no longer tell the difference between clearing a filter and leaving it out of the submission.

This is one reason we chose Base UI. It handles selection, keyboard navigation and popup positioning while leaving us room to style the controls and decide which events plugin authors receive.

In [Dory’s Select component](https://github.com/dorylab/dory/blob/v0.46.0/packages/app-ui/src/controls.tsx), we keep a hidden native `<select>` for single selection when the plugin supplies `name` or `onChange`. When the selection changes, we write the raw value to that element and dispatch a bubbling `change` event. Existing plugins can still read `event.currentTarget.value` and submit a form as usual.

Our [browser test](https://github.com/dorylab/dory/blob/v0.46.0/packages/app-ui/test/controls.browser.mjs) checks the visible label, the element that fired the event and the contents of `FormData` independently. The label can look perfect while the other two are wrong.

## The selector hiding in the SQL tab strip

In the [SQL workspace](/sql-client), you can drag a tab to reorder it, activate it with Enter or Space, or right-click it to open a menu. All three interactions belong on the same element.

Previously, a Radix menu trigger used `asChild` to share the tab element. With Base UI’s [`render` prop](https://base-ui.com/react/handbook/composition), we pass that element directly to the trigger. Here’s the shape of it, with the drag and keyboard handlers omitted.

```tsx
<ContextMenuTrigger
  render={<div role="tab" tabIndex={0} aria-selected={isActive} />}
>
  {title}
</ContextMenuTrigger>
```

The menu was easy to spot in code review. A second dependency only becomes obvious when you open enough queries to fill the window, then add one more tab. Which element should scroll to bring it into view?

The old code looked up the DOM tree for `[data-radix-scroll-area-viewport]` and fell back to the tab row’s parent. After a component swap, that parent can still exist even if a different element handles scrolling.

Dory’s `ScrollArea` now gives the tab strip a direct reference to the scrolling element via `viewportRef`. When you add a tab, we calculate the scroll position from its right edge and the width of the viewport. When you reopen a workspace, we leave the strip alone if the active tab is already fully visible.

## Does your draft survive a theme change?

Blue is still the default in Dory. Green and Amber now come in compact layouts too. The sidebar, focus rings and default chart colors follow the palette. Colors you picked for a chart stay put.

Plugins add a wrinkle. Each runs in its own iframe, so changing fonts and colors in the workbench doesn’t automatically update the plugin. Reloading the frame would give it the new theme, at the risk of losing whatever you just typed.

Instead, the workbench [sends a set of approved theme values](https://github.com/dorylab/dory/blob/v0.46.0/apps/web/lib/apps/theme.ts) to the running plugin, including colors, typography and spacing. The plugin applies them in place. Even a menu that’s already open can change color.

We ran the same [theme test](https://github.com/dorylab/dory/blob/v0.46.0/packages/app-ui/test/theme.browser.mjs) in Chromium, Firefox and WebKit. It types `Keep this draft` into a field, switches to a compact layout, opens a menu and turns on dark mode. After checking the menu background and highlight, the test presses Esc and reads the field one more time.

The text is still there. You can keep typing.

[Explore the Base UI migration and test results on GitHub](https://github.com/dorylab/dory/pull/486)

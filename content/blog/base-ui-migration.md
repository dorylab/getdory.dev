---
title: "From Radix UI to Base UI: Why We Chose a New Foundation for Dory"
description: "We changed 362 files and Dory looks much the same. Here’s why searchable lists, connection dialogs and a growing plugin ecosystem made the move worthwhile."
category: "Engineering"
cover: "/images/blog/base-ui-cover.png"
---

# From Radix UI to Base UI: Why We Chose a New Foundation for Dory

![An exploded paper model of a database interface with a table, a menu and a switch on separate layers.](/images/blog/base-ui-cover.png)

We recently moved the controls in Dory’s workbench and plugin UI from Radix UI to Base UI.

[The pull request](https://github.com/dorylab/dory/pull/486) changed **362 files**, adding 9,005 lines of code and removing 11,354.

Put the two versions of Dory side by side and you might have a hard time telling them apart.

Why spend that much effort on a change you can barely see?

The answer has a lot to do with where we want to take Dory over the next few years.

## Why we spend so much time on the UI

From the day we started Dory, we wanted to build a [database client](/sql-client) that felt good to use and looked good on screen.

Database clients have an unusual place in a developer’s day. You might open one every morning, spend hours in it and stick with the same tool for years. When we tried the most popular clients, we were struck by how slowly the day-to-day experience seemed to have evolved.

We thought Dory could do better.

As the project grew, we found ourselves spending more time on surprisingly specific questions. How should a menu respond to the keyboard? Where should focus go when a dialog closes? If several popups are open, which one should Esc dismiss first? Should the answer depend on which database plugin you’re using?

![In Dory’s plugin test, the first press of Esc returns focus to Pinned. The second returns it to Edit.](/images/blog/base-ui-escape.png)

The frames above come from one of our [plugin tests](https://github.com/dorylab/dory/blob/v0.46.0/packages/app-ui/test/controls.browser.mjs). Press Esc once and the list closes, returning focus to the control showing **Pinned**. Press it again and the dialog closes, returning focus to **Edit**. You can press Enter to open it again.

Few of these details would earn a line in the release notes on their own. Together, they determine how comfortable a tool feels at the end of a long day.

Working through those questions led us back to the libraries underneath Dory’s interface.

## Why Base UI?

We’d been happy with shadcn/ui and Radix UI. They gave us the freedom to design Dory the way we wanted and saved us from implementing a lot of common interactions ourselves.

We kept the shadcn/ui component layer and switched the underlying primitives to Base UI.

Some members of the [Base UI team](https://base-ui.com/react/overview/about) helped build Radix UI. They brought years of experience designing low-level React components to a fresh look at those APIs. In July 2026, [shadcn/ui made Base UI the default for new projects](https://ui.shadcn.com/docs/changelog/2026-07-base-ui-default) and continued supporting Radix UI.

Four design choices in particular won us over.

### 01. A broader set of primitives

If you’ve built a fairly complex app with Radix UI, you may have asked the same question we did.

**Where’s the combobox?**

A searchable picker is one of the most common controls in Dory. You reach for one to switch connections, find a table, choose a column, configure a chart or mention a database object in an AI conversation.

We used to combine a Popover with a Command component and coordinate the search text, selection and keyboard highlight ourselves.

Base UI ships both a [Combobox](https://base-ui.com/react/components/combobox) and an [Autocomplete](https://base-ui.com/react/components/autocomplete). The combobox supports multiple selections and asynchronous search, and it works with virtualized lists.

That matters in a database client. A typical website might offer a dozen options in a dropdown. Dory may be looking at thousands of tables and tens of thousands of columns.

Say you type `order` and press the down arrow twice to highlight `order_items`. Another batch of results arrives and the list changes order. Should the highlight follow the table or stay on the same row number? If most rows haven’t been rendered yet, where should the list scroll on the next keystroke?

A lot goes into a seemingly simple picker. We’re happy to let a library dedicated to these interactions do more of that work.

### 02. Knowing why a dialog closed

One of our favorite things about Base UI is that it tells you **why a component’s state changed**.

Here’s a typical handler we used to write to keep track of whether a dialog was open.

```tsx
onOpenChange={(open) => {
  setOpen(open);
}}
```

Now imagine a database connection form. You’ve just spent a few minutes configuring an SSH tunnel, TLS certificates and connection parameters. Your mouse slips and you click outside the dialog. We’d like to protect that work while still letting you close the dialog deliberately.

With Base UI’s [Dialog](https://base-ui.com/react/components/dialog), we can express that rule in a single callback.

```tsx
onOpenChange={(open, details) => {
  if (!open && dirty && details.reason === "outside-press") {
    details.cancel();
    return;
  }
  setOpen(open);
}}
```

Here, `dirty` means the form has unsaved changes. Clicking outside, pressing Esc and clicking the close button produce three different reasons, `outside-press`, `escape-key` and `close-press`. This example blocks only the first.

Radix UI can do this too, typically through separate event handlers. With Base UI, we can read the rules for closing the dialog in one place. That’s valuable in a workbench as complex as Dory.

### 03. One dialog, many ways in

Another feature we like is [multiple triggers](https://base-ui.com/react/components/dialog#multiple-triggers).

Take editing a connection. On the connections page, you can click the edit button on a connection card or right-click the card and choose Edit. In the future, we’d like you to be able to go straight from a failed connection message to the editor.

Typically, we’d keep shared state for the connection being edited and whether the dialog was open, then pass functions around to the components that needed them.

With Base UI, we can create a shared handle for the dialog and specify that each trigger will supply a string containing a connection ID.

```tsx
import { Dialog } from "@base-ui/react/dialog";

const editDialog = Dialog.createHandle<string>();
```

Buttons in different parts of the app can use the same handle and pass their own connection IDs as the `payload`.

```tsx
<Dialog.Trigger handle={editDialog} payload={connection.id}>
  Edit Connection
</Dialog.Trigger>
```

We define the dialog once. Here, `ConnectionForm` stands in for our own form.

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

The buttons can live in entirely separate React components. Wherever you started, the form receives the ID of the connection you chose.

On a site with a handful of pages, that might sound like a small convenience. It starts to feel very natural in a workbench full of toolbars, sidebars, context menus, quick actions and independent modules.

That’s where Dory is headed.

### 04. Building our own components on top of Base UI

This is the part that matters most to us.

Base UI is a [headless component library](https://base-ui.com/react/overview/about). It leaves the visual design and styling approach up to us. We can work with individual parts of a component, combine them or replace them. Tools like [`render`, `useRender` and `mergeProps`](https://base-ui.com/react/utils/use-render) let us build components of our own using the same patterns.

As Dory grows, we need more controls that are specific to working with databases. We’d like to bring them together in a Dory design system.

- `ConnectionPicker` for switching connections
- `DatabasePicker` for choosing a database
- `TablePicker` for finding a table
- `ColumnPicker` for selecting columns
- `SQLPreview` for inspecting SQL
- `ResultSet` for exploring query results

Take `TablePicker`. In the SQL Console it might be a compact toolbar button. In an AI conversation it might be a chip bearing the table name. In the data import wizard it might be a full form field.

They look different, but searching, selecting, moving through results with the keyboard and returning focus should feel familiar in all three places. When we fix a keyboard issue in the picker, every surface that uses it benefits.

**We want Base UI to be the foundation of that design system, so each new Dory component can build on the interaction decisions we’ve already made.**

## Getting ready for more plugins

We’ve also been working on Dory’s App Center. As we add more data sources and third-party apps, each database will have room for its own interface while sharing common capabilities with Dory.

How do we make plugins written by different developers feel like part of the same product?

We want someone building a database plugin to be able to pick up Dory’s tables, pickers, menus, dialogs and database-specific components and get straight to the interesting part of the job. What can this particular database do, and how can we make the most of it?

Dory should already have taken care of dark mode, compact layouts, keyboard navigation and focus management.

That’s a good reason to settle on a common foundation now. It would be much more expensive to come back to these questions after dozens of plugins had each built their own controls.

## What changed in Dory along the way

The migration gave us a chance to revisit the existing interface. Starting with [Dory v0.46.0](https://github.com/dorylab/dory/releases/tag/v0.46.0), you can see the results in the workbench.

- Web, Desktop and plugin controls share the same underlying primitives.
- We reviewed all 11 theme options in both light and dark modes.
- We aligned colors, corner radii and spacing in compact layouts.
- We improved search highlighting, keyboard navigation in menus and focus restoration after dialogs close.
- Open plugins now follow changes to the workbench palette and fonts in real time.
- Chart colors you choose yourself survive a theme change.

We added a small step to our [theme test](https://github.com/dorylab/dory/blob/v0.46.0/packages/app-ui/test/theme.browser.mjs). It types `Keep this draft` into a plugin field, switches to a compact layout, opens a menu and turns on dark mode. After checking the menu colors, it goes back to the field to make sure the text is still there.

Most people will never notice some of these details. We think they’re worth the time.

## Would we recommend switching?

If your project already uses Radix UI, we think you can probably keep using it.

For Dory, we’re looking several years ahead. We expect to support more databases, more complex analysis, deeper interactions with AI and a growing community of plugin developers.

Base UI gives us more of the controls we need, finer control over interactions and flexible ways to compose our own components. That’s a foundation we’re comfortable building on for the next few years.

We’ve always believed that a great developer tool should be as pleasant to use after hours of work as it is powerful.

If you’re going to spend eight hours a day with a piece of software, the least we can do is spend a little more time on the details.

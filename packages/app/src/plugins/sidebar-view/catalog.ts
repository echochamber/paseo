import type { InstalledPlugin } from "../types";

export interface SidebarViewEntry {
  id: string;
  title: string;
  plugin: InstalledPlugin;
  view: InstalledPlugin["sidebarViews"][number];
}

export function sidebarViews(plugins: readonly InstalledPlugin[]): SidebarViewEntry[] {
  const entries = new Map<string, SidebarViewEntry>();
  for (const plugin of plugins) {
    for (const view of plugin.sidebarViews) {
      const id = `${plugin.id}/${view.id}`;
      if (!entries.has(id))
        entries.set(id, {
          id,
          title: plugin.i18n.resolve(view.title, plugin.locale),
          plugin,
          view,
        });
    }
  }
  return [...entries.values()];
}

/**
 * The view after `selection` in the order Settings lists them, default first.
 * A selection whose plugin is gone renders as the default, so it steps from there.
 * Null when no plugin offers a view.
 */
export function nextSidebarView(selection: string, viewIds: readonly string[]): string | null {
  if (viewIds.length === 0) return null;
  const order = ["default", ...viewIds];
  const current = Math.max(order.indexOf(selection), 0);
  return order[(current + 1) % order.length] ?? null;
}

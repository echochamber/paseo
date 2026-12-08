import { describe, expect, it } from "vitest";
import { nextSidebarView } from "./catalog";

describe("nextSidebarView", () => {
  it("has nowhere to go when no plugin offers a view", () => {
    expect(nextSidebarView("default", [])).toBeNull();
  });

  it("steps from the default sidebar to the first plugin view", () => {
    expect(nextSidebarView("default", ["a/one", "b/two"])).toBe("a/one");
  });

  it("wraps from the last plugin view back to the default sidebar", () => {
    expect(nextSidebarView("b/two", ["a/one", "b/two"])).toBe("default");
  });

  it("steps from an uninstalled view as if the default were selected", () => {
    expect(nextSidebarView("gone/view", ["a/one", "b/two"])).toBe("a/one");
  });
});

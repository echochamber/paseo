import { useCallback } from "react";
import { useFetchQuery } from "@/data/query";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useInstalledPlugins } from "../registry";
import { nextSidebarView, sidebarViews } from "./catalog";

const key = "sidebar.view";
const queryKey = [key];

export interface SidebarViewStorage {
  getItem(key: string): Promise<string | null>;
  setItem(key: string, value: string): Promise<void>;
}
export type SidebarViewSelectionState =
  | { status: "loading" }
  | { status: "error"; error: Error }
  | { status: "ready"; selection: string };

export function useSidebarViewSelection(storage: SidebarViewStorage = AsyncStorage) {
  const client = useQueryClient();
  const query = useFetchQuery({
    queryKey,
    queryFn: async () => (await storage.getItem(key)) ?? "default",
    dataShape: "value",
    immutableWhen: () => true,
  });
  const save = useMutation({
    mutationFn: (selection: string) => storage.setItem(key, selection),
    onSuccess: (_result, selection) => {
      client.setQueryData(queryKey, selection);
    },
  });
  let state: SidebarViewSelectionState;
  if (query.isPending) state = { status: "loading" };
  else if (query.isError) state = { status: "error", error: query.error };
  else state = { status: "ready", selection: query.data };
  const { refetch } = query;
  const reload = useCallback(() => {
    void refetch();
  }, [refetch]);
  return {
    state,
    reload,
    setSelection: save.mutate,
    pending: save.isPending,
    error: save.error,
  };
}

/** Steps to the next sidebar view; returns whether there was one to step to. */
export function useCycleSidebarView(): () => boolean {
  const viewIds = sidebarViews(useInstalledPlugins())
    .map((view) => view.id)
    .join("\n");
  const { state, setSelection } = useSidebarViewSelection();
  const selection = state.status === "ready" ? state.selection : null;
  return useCallback(() => {
    if (selection === null) return false;
    const next = nextSidebarView(selection, viewIds ? viewIds.split("\n") : []);
    if (next === null) return false;
    setSelection(next);
    return true;
  }, [selection, viewIds, setSelection]);
}

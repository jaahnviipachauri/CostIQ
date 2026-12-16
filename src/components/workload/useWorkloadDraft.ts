"use client";

import { useCallback, useMemo, useSyncExternalStore } from "react";
import { emptyLine, parseDraft, type FormLine } from "@/lib/workload/form";

const STORAGE_KEY = "costiq.workload.v1";
const listeners = new Set<() => void>();

/** Holds the draft when the browser blocks storage, so the form still works for this visit. */
let memoryDraft: string | null = null;

function readDraft(): string | null {
  try {
    return localStorage.getItem(STORAGE_KEY) ?? memoryDraft;
  } catch {
    return memoryDraft;
  }
}

function writeDraft(lines: FormLine[]): void {
  memoryDraft = JSON.stringify(lines);
  try {
    localStorage.setItem(STORAGE_KEY, memoryDraft);
  } catch {
    // Storage is full or blocked; memoryDraft keeps the form usable.
  }
  listeners.forEach((notify) => notify());
}

function subscribe(notify: () => void): () => void {
  listeners.add(notify);
  window.addEventListener("storage", notify);
  return () => {
    listeners.delete(notify);
    window.removeEventListener("storage", notify);
  };
}

export function useWorkloadDraft(modelIds: ReadonlySet<string>, defaultModelId: string) {
  const raw = useSyncExternalStore(subscribe, readDraft, () => null);
  const lines = useMemo(
    () => parseDraft(raw, modelIds) ?? [emptyLine("line-1", defaultModelId)],
    [raw, modelIds, defaultModelId],
  );
  const setLines = useCallback((next: FormLine[]) => writeDraft(next), []);
  return [lines, setLines] as const;
}

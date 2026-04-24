"use client";

import { useLocalStorage } from "@/lib/storage";
import { DEFAULT_OLLAMA_MODEL, DEFAULT_OLLAMA_URL } from "@/lib/ollama";

export interface AIPrefs {
  baseUrl: string;
  model: string;
  shareContext: boolean;
}

const DEFAULT: AIPrefs = {
  baseUrl: DEFAULT_OLLAMA_URL,
  model: DEFAULT_OLLAMA_MODEL,
  shareContext: true,
};

export function useAIPrefs() {
  return useLocalStorage<AIPrefs>("cookd.aiPrefs.v1", DEFAULT);
}

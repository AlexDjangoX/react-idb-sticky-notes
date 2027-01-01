import { createContext, useContext } from "react";

export const MarkdownTaskLineContext = createContext<number | undefined>(
  undefined,
);

export function useMarkdownTaskLine(): number | undefined {
  return useContext(MarkdownTaskLineContext);
}

import { create } from "zustand";

interface BookmarkState {
  saved: Set<string>;
  toggle: (articleId: string) => void;
  setSaved: (ids: string[]) => void;
}

export const useBookmarks = create<BookmarkState>((set) => ({
  saved: new Set<string>(),
  toggle: (articleId) =>
    set((state) => {
      const next = new Set(state.saved);
      if (next.has(articleId)) next.delete(articleId);
      else next.add(articleId);
      return { saved: next };
    }),
  setSaved: (ids) => set({ saved: new Set(ids) }),
}));

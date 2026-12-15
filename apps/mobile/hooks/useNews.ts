import { useInfiniteQuery, useQuery } from "@tanstack/react-query";
import { apiGet } from "../services/api";
import type { Article, Paginated } from "../types";

export interface NewsFilters {
  sourceId?: string;
  category?: string;
  q?: string;
}

export function useNews(filters: NewsFilters = {}) {
  return useQuery({
    queryKey: ["news", filters],
    queryFn: () => apiGet<Paginated<Article>>("/api/news", { sourceId: filters.sourceId, category: filters.category, limit: 20 }),
  });
}

export function useInfiniteNews() {
  return useInfiniteQuery({
    queryKey: ["news", "infinite"],
    queryFn: ({ pageParam }) => apiGet<Paginated<Article>>("/api/news", { limit: 20, cursor: pageParam }),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (lastPage) => lastPage.nextCursor ?? undefined,
  });
}

export function useSearch(query: string) {
  return useQuery({
    queryKey: ["search", query],
    queryFn: () => apiGet<Paginated<Article>>("/api/news/search", { q: query, limit: 20 }),
    enabled: query.length > 1,
  });
}

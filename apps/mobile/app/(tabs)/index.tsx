import { useMemo, useState } from "react";
import { Pressable, RefreshControl, ScrollView, Text, View } from "react-native";
import { ArticleCard } from "../../components/ArticleCard";
import { EmptyState } from "../../components/ui/EmptyState";
import { ErrorState } from "../../components/ui/ErrorState";
import { Skeleton } from "../../components/ui/Skeleton";
import { theme } from "../../constants/theme";
import { useInfiniteNews } from "../../hooks/useNews";
import { apiGet } from "../../services/api";
import { useQuery } from "@tanstack/react-query";
import type { Article, Paginated, TrendingTopic } from "../../types";

function greeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

export default function HomeScreen() {
  const [category, setCategory] = useState<string | undefined>();
  const news = useInfiniteNews();
  const trending = useQuery({
    queryKey: ["trending"],
    queryFn: () => apiGet<TrendingTopic[]>("/api/trending"),
  });

  const articles = useMemo(() => news.data?.pages.flatMap((page) => page.items) ?? [], [news.data]);
  const filtered = category ? articles.filter((article) => article.title.toLowerCase().includes(category.toLowerCase())) : articles;
  const error = news.error instanceof Error ? news.error.message : null;

  return (
    <ScrollView
      style={{ backgroundColor: theme.background }}
      contentContainerStyle={{ padding: 16, gap: 20, paddingBottom: 48 }}
      refreshControl={<RefreshControl refreshing={news.isRefetching} onRefresh={() => { void news.refetch(); }} tintColor={theme.accent} />}
    >
      <View>
        <Text style={{ color: theme.textSecondary, fontSize: 13 }}>
          {new Date().toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric", year: "numeric" })}
        </Text>
        <Text style={{ color: theme.text, fontSize: 30, fontWeight: "800", marginTop: 4 }}>{greeting()}.</Text>
        <Text style={{ color: theme.textSecondary, fontSize: 14, marginTop: 6 }}>Your AI news briefing, verified and sourced.</Text>
      </View>

      {trending.data && trending.data.length > 0 ? (
        <View>
          <Text style={{ color: theme.text, fontSize: 18, fontWeight: "700", marginBottom: 10 }}>Trending topics</Text>
          <Text style={{ color: theme.textSecondary, fontSize: 13, lineHeight: 22 }}>
            {trending.data.slice(0, 6).map((topic) => topic.label).join(" · ")}
          </Text>
        </View>
      ) : null}

      <View style={{ flexDirection: "row", gap: 8 }}>
        {[undefined, "model", "research", "open source"].map((filter) => (
          <Text
            key={filter ?? "all"}
            onPress={() => setCategory(filter)}
            accessibilityRole="button"
            style={{
              color: category === filter ? "#fff" : theme.textSecondary,
              backgroundColor: category === filter ? theme.accent : theme.surface,
              borderRadius: 999,
              paddingHorizontal: 14,
              paddingVertical: 8,
              fontSize: 12,
              fontWeight: "600",
            }}
          >
            {filter ? filter.toUpperCase() : "ALL"}
          </Text>
        ))}
      </View>

      <View>
        <Text style={{ color: theme.text, fontSize: 20, fontWeight: "700", marginBottom: 12 }}>Latest AI news</Text>
        {news.isLoading ? (
          <View style={{ gap: 12 }}>
            <Skeleton height={120} />
            <Skeleton height={120} />
            <Skeleton height={120} />
          </View>
        ) : error ? (
          <ErrorState message={error} onRetry={() => news.refetch()} />
        ) : filtered.length === 0 ? (
          <EmptyState title="No stories yet" message="Feeds are collected in the background. Pull to refresh." onAction={() => news.refetch()} />
        ) : (
          filtered.map((article) => <ArticleCard key={article.id} article={article} />)
        )}
        {news.isFetchingNextPage ? <Skeleton height={80} /> : null}
        {news.hasNextPage ? (
          <Pressable accessibilityRole="button" accessibilityLabel="Load more articles" onPress={() => { void news.fetchNextPage(); }}>
            <Text style={{ color: theme.accent, fontSize: 14, fontWeight: "600" }}>Load more</Text>
          </Pressable>
        ) : null}
      </View>
    </ScrollView>
  );
}

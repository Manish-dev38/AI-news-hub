import { ScrollView, Text } from "react-native";
import { useLocalSearchParams } from "expo-router";
import { useQuery } from "@tanstack/react-query";
import { ArticleCard } from "../../components/ArticleCard";
import { EmptyState } from "../../components/ui/EmptyState";
import { theme } from "../../constants/theme";
import { apiGet } from "../../services/api";
import type { Article } from "../../types";

export default function CollectionScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const saved = useQuery({
    queryKey: ["collection", id],
    queryFn: () => apiGet<{ article: Article }[]>("/api/bookmarks"),
  });
  const articles = (saved.data ?? []).map((entry) => entry.article);

  return (
    <ScrollView style={{ backgroundColor: theme.background }} contentContainerStyle={{ padding: 16, gap: 12, paddingBottom: 48 }}>
      <Text style={{ color: theme.text, fontSize: 24, fontWeight: "800" }}>Collection: {id}</Text>
      {articles.length === 0 ? (
        <EmptyState title="Empty collection" message="Save articles to this collection from the article screen." />
      ) : (
        articles.map((article) => <ArticleCard key={article.id} article={article} />)
      )}
    </ScrollView>
  );
}

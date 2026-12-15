import { useState } from "react";
import { ScrollView, Text, TextInput, View } from "react-native";
import { useQuery } from "@tanstack/react-query";
import { ArticleCard } from "../../components/ArticleCard";
import { EmptyState } from "../../components/ui/EmptyState";
import { theme } from "../../constants/theme";
import { apiGet } from "../../services/api";
import type { Article } from "../../types";

export default function BookmarksScreen() {
  const [keyword, setKeyword] = useState("");
  const saved = useQuery({
    queryKey: ["bookmarks", keyword],
    queryFn: () => apiGet<{ article: Article }[]>("/api/bookmarks", { q: keyword || undefined }),
  });

  return (
    <ScrollView style={{ backgroundColor: theme.background }} contentContainerStyle={{ padding: 16, gap: 16, paddingBottom: 48 }}>
      <Text style={{ color: theme.text, fontSize: 28, fontWeight: "800" }}>Bookmarks</Text>
      <TextInput
        accessibilityLabel="Search saved articles"
        placeholder="Search saved articles"
        placeholderTextColor={theme.textSecondary}
        value={keyword}
        onChangeText={setKeyword}
        style={{ backgroundColor: theme.surface, borderWidth: 1, borderColor: theme.border, borderRadius: 12, color: theme.text, padding: 14 }}
      />
      <View style={{ flexDirection: "row", gap: 8 }}>
        <Text style={{ color: theme.accent, fontSize: 13, fontWeight: "600" }}>Saved</Text>
        <Text style={{ color: theme.textSecondary, fontSize: 13 }}>· Reading history is tracked when you open an article</Text>
      </View>
      {(saved.data ?? []).length === 0 ? (
        <EmptyState title="No saved articles" message="Bookmark stories from Home or Explore to read them here." />
      ) : (
        saved.data?.map((entry) => <ArticleCard key={entry.article.id} article={entry.article} />)
      )}
    </ScrollView>
  );
}

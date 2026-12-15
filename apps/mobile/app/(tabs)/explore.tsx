import { useState } from "react";
import { ScrollView, Text, TextInput, View } from "react-native";
import { ArticleCard } from "../../components/ArticleCard";
import { EmptyState } from "../../components/ui/EmptyState";
import { CATEGORY_LABELS, theme } from "../../constants/theme";
import { useNews, useSearch } from "../../hooks/useNews";

export default function ExploreScreen() {
  const [category, setCategory] = useState<string | undefined>();
  const [keyword, setKeyword] = useState("");
  const news = useNews({ category });
  const search = useSearch(keyword);
  const articles = keyword.length > 1 ? (search.data?.items ?? []) : (news.data?.items ?? []);

  return (
    <ScrollView style={{ backgroundColor: theme.background }} contentContainerStyle={{ padding: 16, gap: 16, paddingBottom: 48 }}>
      <Text style={{ color: theme.text, fontSize: 28, fontWeight: "800" }}>Explore</Text>
      <TextInput
        accessibilityLabel="Search articles"
        placeholder="Search AI news"
        placeholderTextColor={theme.textSecondary}
        value={keyword}
        onChangeText={setKeyword}
        style={{
          backgroundColor: theme.surface,
          borderWidth: 1,
          borderColor: theme.border,
          borderRadius: 12,
          color: theme.text,
          padding: 14,
          fontSize: 15,
        }}
      />
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
        {Object.entries(CATEGORY_LABELS).map(([slug, label]) => (
          <Text
            key={slug}
            onPress={() => setCategory(category === slug ? undefined : slug)}
            accessibilityRole="button"
            style={{
              color: category === slug ? "#fff" : theme.textSecondary,
              backgroundColor: category === slug ? theme.accent : theme.surface,
              borderColor: theme.border,
              borderWidth: 1,
              borderRadius: 999,
              paddingHorizontal: 12,
              paddingVertical: 8,
              fontSize: 12,
            }}
          >
            {label}
          </Text>
        ))}
      </View>
      <Text style={{ color: theme.textSecondary, fontSize: 13 }}>{articles.length} result(s)</Text>
      {articles.length === 0 ? (
        <EmptyState title="Nothing found" message="Try a different category or keyword." />
      ) : (
        articles.map((article) => <ArticleCard key={article.id} article={article} category={category ? CATEGORY_LABELS[category] : undefined} />)
      )}
    </ScrollView>
  );
}

import { Pressable, Text, View, Image } from "react-native";
import { useRouter } from "expo-router";
import { theme } from "../constants/theme";
import { useBookmarks } from "../stores/bookmarks";
import type { Article } from "../types";
import { Badge } from "./ui/Badge";

function relativeTime(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const hours = Math.max(0, Math.floor(diff / 3_600_000));
  if (hours < 1) return "just now";
  if (hours < 24) return `${hours}h ago`;
  return `${Math.floor(hours / 24)}d ago`;
}

export function ArticleCard({
  article,
  publisher,
  category,
  verification,
  credibility,
}: {
  article: Article;
  publisher?: string;
  category?: string;
  verification?: string;
  credibility?: string;
}) {
  const router = useRouter();
  const saved = useBookmarks((state) => state.saved.has(article.id));
  const toggle = useBookmarks((state) => state.toggle);

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Open article: ${article.title}`}
      onPress={() => router.push(`/article/${article.id}`)}
      style={{ backgroundColor: theme.card, borderRadius: theme.radius, borderWidth: 1, borderColor: theme.border, padding: 16, marginBottom: 12 }}
    >
      <View style={{ flexDirection: "row", gap: 12 }}>
        <View style={{ flex: 1, gap: 8 }}>
          <Text numberOfLines={3} style={{ color: theme.text, fontSize: 17, fontWeight: "700", lineHeight: 23 }}>
            {article.title}
          </Text>
          <Text style={{ color: theme.textSecondary, fontSize: 12 }}>
            {publisher ?? "Publisher"} · {relativeTime(article.publishedAt)}
          </Text>
          {article.excerpt ? (
            <Text numberOfLines={2} style={{ color: theme.textSecondary, fontSize: 13, lineHeight: 19 }}>
              {article.excerpt}
            </Text>
          ) : null}
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6 }}>
            {category ? <Badge label={category} tone="accent" /> : null}
            {verification ? <Badge label={verification} tone="neutral" /> : null}
            {credibility ? <Badge label={credibility} tone="good" /> : null}
          </View>
        </View>
        {article.thumbnailUrl ? (
          <Image source={{ uri: article.thumbnailUrl }} style={{ width: 72, height: 72, borderRadius: 10 }} resizeMode="cover" />
        ) : null}
      </View>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={saved ? "Remove bookmark" : "Bookmark article"}
        onPress={() => toggle(article.id)}
        hitSlop={12}
        style={{ position: "absolute", top: 12, right: 12 }}
      >
        <Text style={{ color: saved ? theme.accent : theme.textSecondary, fontSize: 20 }}>{saved ? "★" : "☆"}</Text>
      </Pressable>
    </Pressable>
  );
}

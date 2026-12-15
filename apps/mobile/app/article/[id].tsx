import { Linking, Pressable, ScrollView, Text, View } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useMutation, useQuery } from "@tanstack/react-query";
import { VerificationReportView } from "../../components/VerificationReport";
import { EvidenceList } from "../../components/EvidenceList";
import { Badge } from "../../components/ui/Badge";
import { Skeleton } from "../../components/ui/Skeleton";
import { ErrorState } from "../../components/ui/ErrorState";
import { theme } from "../../constants/theme";
import { apiGet, apiPost } from "../../services/api";
import { useBookmarks } from "../../stores/bookmarks";
import type { Article, Paginated, VerificationReport } from "../../types";

export default function ArticleScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const saved = useBookmarks((state) => state.saved.has(id));
  const toggle = useBookmarks((state) => state.toggle);
  const article = useQuery({ queryKey: ["article", id], queryFn: () => apiGet<Article>(`/api/news/${id}`) });
  const verification = useQuery({
    queryKey: ["verification", id],
    queryFn: () => apiGet<VerificationReport>(`/api/verification/article/${id}`),
    retry: false,
  });
  const related = useQuery({ queryKey: ["related", id], queryFn: () => apiGet<Paginated<Article>>("/api/news", { limit: 5 }) });
  const markRead = useMutation({ mutationFn: () => apiPost("/api/bookmarks", { articleId: id }) });

  if (article.isLoading) return <View style={{ backgroundColor: theme.background, padding: 16, gap: 16 }}><Skeleton height={40} /><Skeleton height={120} /></View>;
  if (article.isError || !article.data) return <ErrorState message={article.error instanceof Error ? article.error.message : "Article unavailable"} />;

  const item = article.data;
  return (
    <ScrollView style={{ backgroundColor: theme.background }} contentContainerStyle={{ padding: 16, gap: 18, paddingBottom: 48 }}>
      <Text style={{ color: theme.text, fontSize: 27, fontWeight: "800", lineHeight: 34 }}>{item.title}</Text>
      <Text style={{ color: theme.textSecondary, fontSize: 13 }}>{item.author ?? "Publisher"} · {new Date(item.publishedAt).toLocaleString()}</Text>

      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
        <Badge label="RSS excerpt — not the full article" tone="warn" />
        {verification.data ? <Badge label={verification.data.status} tone="neutral" /> : <Badge label="Verification pending" tone="neutral" />}
      </View>

      {item.excerpt ? <Text style={{ color: theme.text, fontSize: 15, lineHeight: 23 }}>{item.excerpt}</Text> : null}

      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10 }}>
        <Pressable accessibilityRole="button" accessibilityLabel={saved ? "Remove bookmark" : "Bookmark"} onPress={() => toggle(item.id)}>
          <Text style={{ color: theme.accent, fontSize: 14 }}>{saved ? "★ Saved" : "☆ Save"}</Text>
        </Pressable>
        <Pressable accessibilityRole="button" accessibilityLabel="Open original article" onPress={() => Linking.openURL(item.originalUrl)}>
          <Text style={{ color: theme.accent, fontSize: 14 }}>Open original ↗</Text>
        </Pressable>
        <Pressable accessibilityRole="button" accessibilityLabel="Mark as read" onPress={() => markRead.mutate()}>
          <Text style={{ color: theme.accent, fontSize: 14 }}>Mark as read</Text>
        </Pressable>
      </View>

      {verification.data && verification.data.verifiedAt ? (
        <View style={{ backgroundColor: theme.card, borderRadius: 16, borderWidth: 1, borderColor: theme.border, padding: 16, gap: 14 }}>
          <Text style={{ color: theme.text, fontSize: 18, fontWeight: "700" }}>Verification report</Text>
          <VerificationReportView report={verification.data} />
          <EvidenceList title="Evidence examined directly" urls={verification.data.evidence.examined} />
          <EvidenceList title="Contradicting evidence" urls={verification.data.claims.flatMap((claim) => claim.contradictingEvidence)} />
          <Pressable accessibilityRole="button" onPress={() => router.push(`/verification/${item.id}`)}>
            <Text style={{ color: theme.accent, fontSize: 13 }}>Full evidence explorer →</Text>
          </Pressable>
        </View>
      ) : null}

      {related.data?.items.length ? (
        <View>
          <Text style={{ color: theme.text, fontSize: 18, fontWeight: "700", marginBottom: 10 }}>Related coverage</Text>
          {related.data.items.filter((candidate) => candidate.id !== item.id).map((candidate) => (
            <Pressable key={candidate.id} onPress={() => router.push(`/article/${candidate.id}`)} style={{ paddingVertical: 8 }}>
              <Text style={{ color: theme.textSecondary, fontSize: 14 }}>{candidate.title}</Text>
            </Pressable>
          ))}
        </View>
      ) : null}
    </ScrollView>
  );
}

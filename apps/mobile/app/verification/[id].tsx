import { ScrollView, Text, View } from "react-native";
import { useLocalSearchParams } from "expo-router";
import { useQuery } from "@tanstack/react-query";
import { VerificationReportView } from "../../components/VerificationReport";
import { EvidenceList } from "../../components/EvidenceList";
import { Skeleton } from "../../components/ui/Skeleton";
import { theme } from "../../constants/theme";
import { apiGet } from "../../services/api";
import type { VerificationReport } from "../../types";

export default function VerificationScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const report = useQuery({ queryKey: ["verification", id], queryFn: () => apiGet<VerificationReport>(`/api/verification/article/${id}`), retry: false });

  return (
    <ScrollView style={{ backgroundColor: theme.background }} contentContainerStyle={{ padding: 16, gap: 16, paddingBottom: 48 }}>
      <Text style={{ color: theme.text, fontSize: 24, fontWeight: "800" }}>Evidence explorer</Text>
      {report.isLoading ? <Skeleton height={180} /> : null}
      {report.data ? (
        <View style={{ backgroundColor: theme.card, borderRadius: 16, borderWidth: 1, borderColor: theme.border, padding: 16, gap: 16 }}>
          <VerificationReportView report={report.data} />
          <EvidenceList title="Examined directly" urls={report.data.evidence.examined} />
          <EvidenceList title="Publisher statements" urls={report.data.evidence.publisherStatements} />
          <EvidenceList title="Unavailable evidence" urls={report.data.evidence.unavailable} />
          <EvidenceList title="Independent findings" urls={report.data.evidence.independentFindings} />
          <Text style={{ color: theme.textSecondary, fontSize: 12 }}>
            Provider {report.data.provider} · Model {report.data.model} · Verified {new Date(report.data.verifiedAt).toLocaleString()}
          </Text>
        </View>
      ) : (
        <Text style={{ color: theme.textSecondary, fontSize: 14 }}>No verification report is available yet.</Text>
      )}
    </ScrollView>
  );
}

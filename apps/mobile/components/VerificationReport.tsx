import { View, Text } from "react-native";
import { theme } from "../constants/theme";
import { VERDICT_LABELS } from "../constants/theme";
import type { VerificationReport as Report } from "../types";
import { Badge } from "./ui/Badge";

const tone = (verdict: string): "good" | "warn" | "bad" | "neutral" =>
  ["supported", "corroborated"].includes(verdict)
    ? "good"
    : ["contradicted"].includes(verdict)
      ? "bad"
      : ["partially_supported", "unverified", "insufficient_evidence"].includes(verdict)
        ? "warn"
        : "neutral";

export function VerificationReportView({ report }: { report: Report }) {
  return (
    <View style={{ gap: 14 }}>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
        <Badge label={VERDICT_LABELS[report.status] ?? report.status} tone={tone(report.status)} />
        <Text style={{ color: theme.textSecondary, fontSize: 13 }}>Confidence {report.confidence.score}/100</Text>
      </View>
      <Text style={{ color: theme.text, fontSize: 14, lineHeight: 20 }}>{report.explanation}</Text>

      {report.claims.map((claim) => (
        <View key={claim.claimId} style={{ borderLeftWidth: 2, borderLeftColor: theme.accent, paddingLeft: 12, gap: 6 }}>
          <Badge label={VERDICT_LABELS[claim.verdict] ?? claim.verdict} tone={tone(claim.verdict)} />
          <Text style={{ color: theme.text, fontSize: 14 }}>{claim.explanation}</Text>
          {claim.supportingEvidence.length ? (
            <Text style={{ color: "#4ADE80", fontSize: 12 }}>Supporting: {claim.supportingEvidence.join(", ")}</Text>
          ) : null}
          {claim.contradictingEvidence.length ? (
            <Text style={{ color: "#F87171", fontSize: 12 }}>Contradicting: {claim.contradictingEvidence.join(", ")}</Text>
          ) : null}
        </View>
      ))}

      {report.limitations.map((limitation) => (
        <Text key={limitation} style={{ color: theme.textSecondary, fontSize: 12, fontStyle: "italic" }}>
          • {limitation}
        </Text>
      ))}
      <Text style={{ color: theme.textSecondary, fontSize: 11 }}>
        Examined: {report.evidence.examined.length} · Unavailable: {report.evidence.unavailable.length} · Pipeline {report.pipelineVersion}
      </Text>
    </View>
  );
}

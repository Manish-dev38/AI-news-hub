import { View, Text } from "react-native";
import { theme } from "../../constants/theme";

export function Badge({ label, tone = "neutral" }: { label: string; tone?: "neutral" | "accent" | "good" | "warn" | "bad" }) {
  const color = {
    neutral: theme.textSecondary,
    accent: theme.accent,
    good: "#4ADE80",
    warn: "#FBBF24",
    bad: "#F87171",
  }[tone];
  return (
    <View style={{ borderWidth: 1, borderColor: color, borderRadius: 999, paddingHorizontal: 10, paddingVertical: 4 }}>
      <Text style={{ color, fontSize: 11, fontWeight: "600" }}>{label}</Text>
    </View>
  );
}

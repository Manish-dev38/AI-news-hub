import { View, Text, Linking } from "react-native";
import { theme } from "../constants/theme";

export function EvidenceList({ urls, title }: { urls: string[]; title: string }) {
  if (!urls.length) return null;
  return (
    <View style={{ gap: 8 }}>
      <Text style={{ color: theme.text, fontWeight: "700", fontSize: 15 }}>{title}</Text>
      {urls.map((url) => (
        <Text
          key={url}
          onPress={() => Linking.openURL(url)}
          accessibilityRole="link"
          style={{ color: theme.accent, fontSize: 13 }}
          numberOfLines={2}
        >
          {url}
        </Text>
      ))}
    </View>
  );
}

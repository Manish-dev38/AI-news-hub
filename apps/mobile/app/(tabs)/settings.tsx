import type { ReactNode } from "react";
import { useState } from "react";
import { Switch, Text, TextInput, View, ScrollView } from "react-native";
import { useQuery } from "@tanstack/react-query";
import { theme, CATEGORY_LABELS } from "../../constants/theme";
import { usePreferences } from "../../stores/preferences";
import { apiGet } from "../../services/api";
import { setToken } from "../../services/secureToken";
import { Button } from "../../components/ui/Button";

function Row({ label, value, children }: { label: string; value?: string; children?: ReactNode }) {
  return (
    <View style={{ backgroundColor: theme.card, borderRadius: 12, borderWidth: 1, borderColor: theme.border, padding: 14, gap: 4 }}>
      <Text style={{ color: theme.text, fontSize: 15, fontWeight: "600" }}>{label}</Text>
      {value ? <Text style={{ color: theme.textSecondary, fontSize: 12 }}>{value}</Text> : null}
      {children}
    </View>
  );
}

export default function SettingsScreen() {
  const sources = useQuery({ queryKey: ["sources"], queryFn: () => apiGet<{ name: string; status: string }[]>("/api/sources") });
  const preferences = usePreferences();
  const [tokenInput, setTokenInput] = useState("");

  return (
    <ScrollView style={{ backgroundColor: theme.background }} contentContainerStyle={{ padding: 16, gap: 12, paddingBottom: 48 }}>
      <Text style={{ color: theme.text, fontSize: 28, fontWeight: "800", marginBottom: 4 }}>Settings</Text>
      <Row label="News sources" value={`${(sources.data ?? []).filter((s) => s.status === "active").length} active of ${(sources.data ?? []).length}`} />
      <Row label="Daily briefing" value="08:00 Asia/Kolkata" />
      <Row label="API access token" value="Stored in Expo SecureStore, never bundled in the app">
        <TextInput
          accessibilityLabel="API access token"
          placeholder="Bearer token"
          placeholderTextColor={theme.textSecondary}
          secureTextEntry
          value={tokenInput}
          onChangeText={setTokenInput}
          style={{ backgroundColor: theme.surface, borderWidth: 1, borderColor: theme.border, borderRadius: 8, color: theme.text, padding: 10, marginTop: 8 }}
        />
        <View style={{ marginTop: 8 }}>
          <Button label="Save token" onPress={() => { void setToken(tokenInput); setTokenInput(""); }} />
        </View>
      </Row>
      <Row label="MCP endpoint" value="Configure in your MCP client with MCP_AUTH_SECRET" />
      <Row label="AI provider" value="Configured on the server; no keys are stored on this device" />
      <Row label="Notifications">
        <Switch
          accessibilityLabel="Enable notifications"
          value={preferences.notificationsEnabled}
          onValueChange={preferences.setNotifications}
          trackColor={{ false: theme.border, true: theme.accent }}
        />
      </Row>
      <Text style={{ color: theme.textSecondary, fontSize: 13, marginTop: 8 }}>Category preferences</Text>
      {Object.entries(CATEGORY_LABELS).map(([slug, label]) => (
        <View key={slug} style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
          <Text style={{ color: preferences.categories.includes(slug) ? theme.text : theme.textSecondary, fontSize: 14 }}>{label}</Text>
          <Switch
            accessibilityLabel={`Toggle ${label}`}
            value={preferences.categories.includes(slug)}
            onValueChange={() => preferences.toggleCategory(slug)}
            trackColor={{ false: theme.border, true: theme.accent }}
          />
        </View>
      ))}
      <Text style={{ color: theme.textSecondary, fontSize: 12, marginTop: 16 }}>
        AI News Hub · Evidence-based AI news research. RSS excerpts are not the full article.
      </Text>
    </ScrollView>
  );
}

import { View, Text } from "react-native";
import { Button } from "./Button";

export function EmptyState({ title, message, actionLabel, onAction }: { title: string; message: string; actionLabel?: string; onAction?: () => void }) {
  return (
    <View style={{ alignItems: "center", justifyContent: "center", padding: 40, gap: 12 }}>
      <Text style={{ color: "#FFFFFF", fontSize: 20, fontWeight: "700" }}>{title}</Text>
      <Text style={{ color: "#A1A1AA", fontSize: 14, textAlign: "center" }}>{message}</Text>
      {actionLabel && onAction ? <Button label={actionLabel} onPress={onAction} /> : null}
    </View>
  );
}

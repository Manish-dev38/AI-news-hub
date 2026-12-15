import { View, Text } from "react-native";
import { Button } from "./Button";

export function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <View style={{ alignItems: "center", justifyContent: "center", padding: 40, gap: 12 }}>
      <Text style={{ color: "#F87171", fontSize: 16, fontWeight: "600" }}>Something went wrong</Text>
      <Text style={{ color: "#A1A1AA", fontSize: 14, textAlign: "center" }}>{message}</Text>
      {onRetry ? <Button label="Try again" variant="ghost" onPress={onRetry} /> : null}
    </View>
  );
}

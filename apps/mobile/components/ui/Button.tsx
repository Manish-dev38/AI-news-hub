import { Pressable, Text, type PressableProps, type StyleProp, type ViewStyle } from "react-native";
import { theme } from "../../constants/theme";

interface ButtonProps extends PressableProps {
  label: string;
  variant?: "primary" | "ghost";
}

export function Button({ label, variant = "primary", style, ...props }: ButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      style={({ pressed }) => [
        {
          minHeight: 48,
          borderRadius: 12,
          alignItems: "center",
          justifyContent: "center",
          paddingHorizontal: 20,
          backgroundColor: variant === "primary" ? theme.accent : "transparent",
          borderWidth: variant === "ghost" ? 1 : 0,
          borderColor: theme.border,
          opacity: pressed ? 0.8 : 1,
        },
        style as StyleProp<ViewStyle>,
      ]}
      {...props}
    >
      <Text style={{ color: variant === "primary" ? "#fff" : theme.text, fontWeight: "600", fontSize: 15 }}>{label}</Text>
    </Pressable>
  );
}

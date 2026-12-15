import { View, type ViewProps } from "react-native";
import { theme } from "../../constants/theme";

export function Card({ style, children, ...props }: ViewProps) {
  return (
    <View
      style={[
        {
          backgroundColor: theme.card,
          borderRadius: theme.radius,
          borderWidth: 1,
          borderColor: theme.border,
          padding: theme.spacing,
        },
        style,
      ]}
      {...props}
    >
      {children}
    </View>
  );
}

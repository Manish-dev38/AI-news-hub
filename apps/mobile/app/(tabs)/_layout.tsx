import { Tabs } from "expo-router";
import { theme } from "../../constants/theme";

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerStyle: { backgroundColor: theme.background },
        headerTintColor: theme.text,
        tabBarStyle: { backgroundColor: theme.surface, borderTopColor: theme.border },
        tabBarActiveTintColor: theme.accent,
        tabBarInactiveTintColor: theme.textSecondary,
      }}
    >
      <Tabs.Screen name="index" options={{ title: "Home", tabBarIcon: () => null }} />
      <Tabs.Screen name="explore" options={{ title: "Explore", tabBarIcon: () => null }} />
      <Tabs.Screen name="bookmarks" options={{ title: "Bookmarks", tabBarIcon: () => null }} />
      <Tabs.Screen name="assistant" options={{ title: "AI Assistant", tabBarIcon: () => null }} />
      <Tabs.Screen name="settings" options={{ title: "Settings", tabBarIcon: () => null }} />
    </Tabs>
  );
}

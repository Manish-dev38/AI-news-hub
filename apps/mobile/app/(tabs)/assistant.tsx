import { useState } from "react";
import { ScrollView, Text, TextInput, View } from "react-native";
import { useMutation } from "@tanstack/react-query";
import { Button } from "../../components/ui/Button";
import { theme } from "../../constants/theme";
import { apiPost } from "../../services/api";

interface ChatResult {
  answer: string;
  citations: { articleId: string; url: string }[];
}

const SUGGESTIONS = [
  "What happened in AI today?",
  "What are the latest open-source LLM releases?",
  "Which AI news from today has strong supporting evidence?",
  "Show me unverified AI announcements.",
];

export default function AssistantScreen() {
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<{ role: "user" | "assistant"; content: string }[]>([]);
  const chat = useMutation({
    mutationFn: (text: string) => apiPost<ChatResult>("/api/assistant/chat", {
      messages: [...messages, { role: "user", content: text }],
    }),
    onSuccess: (result) => setMessages((current) => [...current, { role: "assistant", content: result.answer }]),
  });

  const send = (text: string) => {
    if (!text.trim()) return;
    setMessages((current) => [...current, { role: "user", content: text }]);
    setInput("");
    chat.mutate(text);
  };

  return (
    <View style={{ flex: 1, backgroundColor: theme.background }}>
      <ScrollView contentContainerStyle={{ padding: 16, gap: 12, paddingBottom: 24 }}>
        <Text style={{ color: theme.text, fontSize: 28, fontWeight: "800" }}>AI Assistant</Text>
        <Text style={{ color: theme.textSecondary, fontSize: 13 }}>Answers are grounded in stored articles and cite real URLs.</Text>
        {messages.map((message, index) => (
          <View
            key={index}
            style={{
              backgroundColor: message.role === "user" ? theme.accent : theme.card,
              borderRadius: 12,
              padding: 12,
              alignSelf: message.role === "user" ? "flex-end" : "stretch",
              maxWidth: "90%",
            }}
          >
            <Text style={{ color: message.role === "user" ? "#fff" : theme.text, fontSize: 14, lineHeight: 20 }}>{message.content}</Text>
          </View>
        ))}
        {chat.data?.citations.map((citation) => (
          <Text key={citation.articleId} style={{ color: theme.accent2, fontSize: 12 }}>
            Source: {citation.url}
          </Text>
        ))}
        {chat.isError ? <Text style={{ color: "#F87171", fontSize: 13 }}>{chat.error.message}</Text> : null}
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8, marginTop: 8 }}>
          {SUGGESTIONS.map((suggestion) => (
            <Text
              key={suggestion}
              onPress={() => send(suggestion)}
              accessibilityRole="button"
              style={{ color: theme.textSecondary, borderWidth: 1, borderColor: theme.border, borderRadius: 999, paddingHorizontal: 10, paddingVertical: 6, fontSize: 11 }}
            >
              {suggestion}
            </Text>
          ))}
        </View>
      </ScrollView>
      <View style={{ flexDirection: "row", gap: 8, padding: 16, borderTopWidth: 1, borderTopColor: theme.border }}>
        <TextInput
          accessibilityLabel="Ask the assistant"
          placeholder="Ask about AI news"
          placeholderTextColor={theme.textSecondary}
          value={input}
          onChangeText={setInput}
          style={{ flex: 1, backgroundColor: theme.surface, borderRadius: 12, padding: 12, color: theme.text }}
        />
        <Button label="Send" onPress={() => send(input)} />
      </View>
    </View>
  );
}

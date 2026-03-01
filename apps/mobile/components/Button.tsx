import { TouchableOpacity, Text, StyleSheet, ActivityIndicator } from "react-native";

type Variant = "primary" | "secondary" | "ghost";

const variantStyles: Record<Variant, { bg: string; text: string }> = {
  primary: { bg: "#2563eb", text: "#fff" },
  secondary: { bg: "#f3f4f6", text: "#111" },
  ghost: { bg: "transparent", text: "#374151" },
};

export function Button({
  title,
  onPress,
  variant = "primary",
  disabled,
  loading,
  style,
}: {
  title: string;
  onPress: () => void;
  variant?: Variant;
  disabled?: boolean;
  loading?: boolean;
  style?: object;
}) {
  const { bg, text } = variantStyles[variant];
  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled || loading}
      style={[
        styles.btn,
        { backgroundColor: bg },
        (disabled || loading) && styles.disabled,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={text} />
      ) : (
        <Text style={[styles.text, { color: text }]}>{title}</Text>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  btn: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  text: { fontSize: 16, fontWeight: "600" },
  disabled: { opacity: 0.6 },
});

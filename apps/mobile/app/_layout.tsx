import { Stack } from "expo-router";
import { RootLayout } from "@/lib/auth";

export default function Layout() {
  return (
    <RootLayout>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="(auth)" />
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="contato/[id]" />
        <Stack.Screen name="oportunidade/[id]" />
      </Stack>
    </RootLayout>
  );
}

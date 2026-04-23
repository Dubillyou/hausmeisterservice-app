import { Stack } from "expo-router";
import { AuthProvider } from "../auth-context";

export default function RootLayout() {
  return (
    <AuthProvider>
      <Stack>
        <Stack.Screen name="index" options={{ title: "Start" }} />
        <Stack.Screen name="login" options={{ title: "Login" }} />
        <Stack.Screen name="objects/index" options={{ title: "Objekte" }} />
        <Stack.Screen name="objects/[id]" options={{ title: "Objektdetail" }} />
        <Stack.Screen name="tasks/index" options={{ title: "Aufgaben" }} />
        <Stack.Screen name="tasks/[id]" options={{ title: "Ticketdetail" }} />
        <Stack.Screen name="evidence/index" options={{ title: "Nachweis" }} />
        <Stack.Screen name="calendar/index" options={{ title: "Kalender" }} />
        <Stack.Screen name="notifications/index" options={{ title: "Benachrichtigungen" }} />
        <Stack.Screen name="profile/index" options={{ title: "Profil" }} />
      </Stack>
    </AuthProvider>
  );
}

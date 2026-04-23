import { Link } from "expo-router";
import { Text, View } from "react-native";
import { useAuth } from "../auth-context";
import { ProtectedView } from "../components/protected-view";

export default function HomeScreen() {
  const { user } = useAuth();
  return (
    <ProtectedView>
      <View style={{ flex: 1, padding: 24, gap: 12, justifyContent: "center" }}>
        <Text style={{ fontSize: 24, fontWeight: "700" }}>Hausmeisterservice Start</Text>
        <Text>Angemeldet als {user?.sub}</Text>
        <Link href="/objects">Objektliste</Link>
        <Link href="/tasks">Aufgabenliste</Link>
        <Link href="/calendar">Kalender</Link>
        <Link href="/notifications">Benachrichtigungen</Link>
        <Link href="/profile">Profil</Link>
      </View>
    </ProtectedView>
  );
}

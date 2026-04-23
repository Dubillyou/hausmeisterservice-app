import { Link } from "expo-router";
import { Text, View } from "react-native";

export default function TasksScreen() {
  return (
    <View style={{ flex: 1, padding: 24, gap: 12 }}>
      <Text style={{ fontSize: 24, fontWeight: "700" }}>Aufgaben</Text>
      <Link href="/tasks/TSK-2026-00001">TSK-2026-00001 Muelltonnen rausstellen</Link>
      <Link href="/tasks/TSK-2026-00002">TSK-2026-00002 Treppenhauskontrolle</Link>
    </View>
  );
}

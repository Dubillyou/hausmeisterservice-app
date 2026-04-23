import { Link, useLocalSearchParams } from "expo-router";
import { Text, View } from "react-native";

export default function TaskDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return (
    <View style={{ flex: 1, padding: 24, gap: 12 }}>
      <Text style={{ fontSize: 24, fontWeight: "700" }}>Ticket {id}</Text>
      <Text>Pflichtnachweisstatus, Checkliste, Fotos, Kommentar und Protokollvorschau folgen hier.</Text>
      <Link href="/evidence">Nachweis / Foto erfassen</Link>
    </View>
  );
}

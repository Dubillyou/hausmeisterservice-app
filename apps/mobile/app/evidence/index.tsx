import { Text, View } from "react-native";

export default function EvidenceScreen() {
  return (
    <View style={{ flex: 1, padding: 24, gap: 12 }}>
      <Text style={{ fontSize: 24, fontWeight: "700" }}>Nachweis und Foto</Text>
      <Text>Placeholder fuer Kamera, Pflichtfoto, Kommentar und Offline-Upload-Queue.</Text>
    </View>
  );
}

import { Text, View } from "react-native";

export default function NotificationsScreen() {
  return (
    <View style={{ flex: 1, padding: 24, gap: 12 }}>
      <Text style={{ fontSize: 24, fontWeight: "700" }}>Benachrichtigungen</Text>
      <Text>Placeholder fuer In-App-Notifications und Eskalationen.</Text>
    </View>
  );
}

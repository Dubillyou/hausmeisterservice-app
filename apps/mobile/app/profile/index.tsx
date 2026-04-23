import { Button, Text, View } from "react-native";
import { useAuth } from "../../auth-context";
import { ProtectedView } from "../../components/protected-view";

export default function ProfileScreen() {
  const { user, logout } = useAuth();
  return (
    <ProtectedView>
      <View style={{ flex: 1, padding: 24, gap: 12 }}>
        <Text style={{ fontSize: 24, fontWeight: "700" }}>Profil</Text>
        <Text>{user?.sub}</Text>
        <Button title="Logout" onPress={logout} />
      </View>
    </ProtectedView>
  );
}

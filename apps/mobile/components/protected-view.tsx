import { Text, View } from "react-native";
import { useAuth } from "../auth-context";

export function ProtectedView({ children }: { children: React.ReactNode }) {
  const { accessToken } = useAuth();

  if (!accessToken) {
    return (
      <View style={{ flex: 1, padding: 24, justifyContent: "center" }}>
        <Text>Bitte zuerst anmelden.</Text>
      </View>
    );
  }

  return <>{children}</>;
}

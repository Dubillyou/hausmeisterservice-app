import { useRouter } from "expo-router";
import { useState } from "react";
import { Button, Text, TextInput, View } from "react-native";
import { useAuth } from "../auth-context";

export default function LoginScreen() {
  const router = useRouter();
  const { login } = useAuth();
  const [email, setEmail] = useState("superadmin@example.com");
  const [password, setPassword] = useState("ChangeMe123!");
  const [error, setError] = useState<string | null>(null);

  async function handleLogin() {
    try {
      setError(null);
      await login(email, password);
      router.replace("/");
    } catch (loginError) {
      setError(loginError instanceof Error ? loginError.message : "Login fehlgeschlagen");
    }
  }

  return (
    <View style={{ flex: 1, padding: 24, justifyContent: "center", gap: 12 }}>
      <Text style={{ fontSize: 24, fontWeight: "700" }}>Login</Text>
      <TextInput value={email} onChangeText={setEmail} placeholder="E-Mail" style={{ borderWidth: 1, padding: 12 }} />
      <TextInput value={password} onChangeText={setPassword} placeholder="Passwort" secureTextEntry style={{ borderWidth: 1, padding: 12 }} />
      <Button title="Anmelden" onPress={() => void handleLogin()} />
      {error ? <Text>{error}</Text> : null}
    </View>
  );
}

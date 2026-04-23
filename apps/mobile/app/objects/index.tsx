import { Link } from "expo-router";
import { useEffect, useState } from "react";
import { Text, View } from "react-native";
import { mobileApiRequest } from "../../api";
import { useAuth } from "../../auth-context";
import { ProtectedView } from "../../components/protected-view";

type ObjectRow = {
  id: string;
  objectNumber: string;
  name: string;
  address: string;
};

export default function ObjectsScreen() {
  const { accessToken } = useAuth();
  const [objects, setObjects] = useState<ObjectRow[]>([]);

  useEffect(() => {
    if (!accessToken) return;
    void mobileApiRequest<ObjectRow[]>("/objects", accessToken).then(setObjects);
  }, [accessToken]);

  return (
    <ProtectedView>
      <View style={{ flex: 1, padding: 24, gap: 12 }}>
        <Text style={{ fontSize: 24, fontWeight: "700" }}>Objekte</Text>
        {objects.map((object) => (
          <Link key={object.id} href={`/objects/${object.id}`}>{object.objectNumber} {object.name}</Link>
        ))}
      </View>
    </ProtectedView>
  );
}

import { useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import { Text, View } from "react-native";
import { mobileApiRequest } from "../../api";
import { useAuth } from "../../auth-context";
import { ProtectedView } from "../../components/protected-view";

type ObjectDetail = {
  id: string;
  objectNumber: string;
  name: string;
  address: string;
  type: string;
  status: string;
  assignments: Array<{ id: string; roleType: string; person?: { displayName: string } | null }>;
  modules: Array<{ id: string; moduleType: string; enabled: boolean }>;
};

export default function ObjectDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { accessToken } = useAuth();
  const [objectDetail, setObjectDetail] = useState<ObjectDetail | null>(null);

  useEffect(() => {
    if (!accessToken || !id) return;
    void mobileApiRequest<ObjectDetail>(`/objects/${id}`, accessToken).then(setObjectDetail);
  }, [accessToken, id]);

  return (
    <ProtectedView>
      <View style={{ flex: 1, padding: 24, gap: 12 }}>
        <Text style={{ fontSize: 24, fontWeight: "700" }}>Objekt {id}</Text>
        {objectDetail ? (
          <>
            <Text>{objectDetail.objectNumber} {objectDetail.name}</Text>
            <Text>{objectDetail.address}</Text>
            <Text>{objectDetail.type}</Text>
            <Text>Status: {objectDetail.status}</Text>
            <Text style={{ fontWeight: "700" }}>Zuweisungen</Text>
            {objectDetail.assignments.map((assignment) => (
              <Text key={assignment.id}>{assignment.roleType}: {assignment.person?.displayName ?? "ohne Person"}</Text>
            ))}
            <Text style={{ fontWeight: "700" }}>Module</Text>
            {objectDetail.modules.map((module) => (
              <Text key={module.id}>{module.moduleType}: {module.enabled ? "aktiv" : "inaktiv"}</Text>
            ))}
          </>
        ) : <Text>Lade Objekt...</Text>}
      </View>
    </ProtectedView>
  );
}

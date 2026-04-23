import { mobileAppState } from "./app-state";

export async function mobileApiRequest<T>(path: string, token: string): Promise<T> {
  const response = await fetch(`${mobileAppState.apiBaseUrl}${path}`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!response.ok) {
    throw new Error(`API Fehler ${response.status}`);
  }

  return response.json() as Promise<T>;
}

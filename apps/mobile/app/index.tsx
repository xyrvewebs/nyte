import { View, ActivityIndicator } from "react-native";

// Root layout's auth-state effect redirects to (auth)/login or (tabs)/home.
// This screen is only ever visible for a brief moment while that resolves.
export default function Index() {
  return (
    <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
      <ActivityIndicator />
    </View>
  );
}

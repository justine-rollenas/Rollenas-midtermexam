import { Redirect } from 'expo-router';

export default function Index() {
  // Always redirect root to the tab navigator so the bottom tabs are visible.
  return <Redirect href="/(tabs)" />;
}

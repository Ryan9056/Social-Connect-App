import { Tabs } from 'expo-router';
import { Platform } from 'react-native';

import { TabIcon } from '@/components/navigation/TabIcon';
import { Brand } from '@/constants/brand';
import { TABS } from '@/constants/tabs';

/** Bottom tab bar for the signed-in app. Tabs come from constants/tabs.ts. */
export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: Brand.red,
        tabBarInactiveTintColor: Brand.textMuted,
        tabBarStyle: {
          backgroundColor: Brand.tabBar,
          borderTopColor: Brand.border,
          // iOS sizes the bar around the home indicator itself; Android/web need room for the labels.
          ...(Platform.OS === 'ios' ? null : { height: 68, paddingTop: 6, paddingBottom: 8 }),
        },
        tabBarLabelStyle: { fontSize: 11, fontWeight: '600' },
        sceneStyle: { backgroundColor: Brand.background },
      }}>
      {TABS.map((tab) => (
        <Tabs.Screen
          key={tab.name}
          name={tab.name}
          options={{
            title: tab.title,
            tabBarIcon: ({ color, focused }) => (
              <TabIcon name={tab.icon} color={String(color)} filled={focused} />
            ),
          }}
        />
      ))}
    </Tabs>
  );
}
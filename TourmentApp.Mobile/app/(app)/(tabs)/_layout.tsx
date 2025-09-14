import { Tabs } from 'expo-router';
import React from 'react';

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
      }}>
      <Tabs.Screen
        name="index"
        options={{
          title: 'Home',
          // Placeholder icon
          tabBarIcon: () => <React.Fragment>H</React.Fragment>,
        }}
      />
      <Tabs.Screen
        name="tests"
        options={{
          title: 'Tests',
          // Placeholder icon
          tabBarIcon: () => <React.Fragment>T</React.Fragment>,
        }}
      />
      <Tabs.Screen
        name="play"
        options={{
          title: 'Play',
          // Placeholder icon
          tabBarIcon: () => <React.Fragment>P</React.Fragment>,
        }}
      />
    </Tabs>
  );
}

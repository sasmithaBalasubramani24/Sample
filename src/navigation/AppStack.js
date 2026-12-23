import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import HomeScreen from '../screens/HomeScreen';
import ScanProblemScreen from '../screens/ScanProblemScreen';
import SolutionScreen from '../screens/SolutionScreen';
import WeaknessReportScreen from '../screens/WeaknessReportScreen';
import { colors, fontWeights } from '../theme';

const Stack = createNativeStackNavigator();

export default function AppStack() {
  return (
    <Stack.Navigator
      initialRouteName="Home"
      screenOptions={{
        headerStyle: { backgroundColor: colors.background },
        headerTintColor: colors.text,
        headerTitleStyle: { fontWeight: fontWeights.bold },
        headerShadowVisible: false,
        contentStyle: { backgroundColor: colors.background },
      }}
    >
      <Stack.Screen
        name="Home"
        component={HomeScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="ScanProblem"
        component={ScanProblemScreen}
        options={{ title: 'Scan Maths Problem' }}
      />
      <Stack.Screen
        name="Solution"
        component={SolutionScreen}
        options={{ title: 'Step-by-Step Solution' }}
      />
      <Stack.Screen
        name="WeaknessReport"
        component={WeaknessReportScreen}
        options={{ title: 'Weakness Report' }}
      />
    </Stack.Navigator>
  );
}

import React, { useEffect, useState } from 'react';
import { StatusBar, SafeAreaView, ActivityIndicator, View } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import SplashScreen from 'expo-splash-screen';
import { useTranslation } from 'react-i18next';
import './src/i18n/config';

import { useGameStore } from './src/services/store';
import { colors } from './src/theme/colors';

// Screens
import AgeGateScreen from './src/screens/AgeGateScreen';
import AuthScreen from './src/screens/AuthScreen';
import LobbyScreen from './src/screens/LobbyScreen';
import GameScreen from './src/screens/GameScreen';
import StoreScreen from './src/screens/StoreScreen';
import VIPScreen from './src/screens/VIPScreen';
import SettingsScreen from './src/screens/SettingsScreen';
import TokenomicsScreen from './src/screens/TokenomicsScreen';
import LedgerScreen from './src/screens/LedgerScreen';

// Navigator types
type RootStackParamList = {
  AgeGate: undefined;
  Auth: undefined;
  MainApp: undefined;
};

type MainTabParamList = {
  Lobby: undefined;
  Game: undefined;
  Store: undefined;
  VIP: undefined;
  Settings: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();
const Tab = createBottomTabNavigator<MainTabParamList>();

// Splash Screen configuration
SplashScreen.preventAutoHideAsync();

const MainTabs = () => {
  const { t } = useTranslation();

  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: colors.background.secondary,
          borderTopColor: colors.accent.gold,
          borderTopWidth: 1
        },
        tabBarActiveTintColor: colors.accent.gold,
        tabBarInactiveTintColor: colors.text.secondary
      }}
    >
      <Tab.Screen
        name="Lobby"
        component={LobbyScreen}
        options={{
          tabBarLabel: t('lobby.welcome'),
          tabBarIcon: ({ color }) => (
            <View style={{ width: 24, height: 24, backgroundColor: color }} />
          )
        }}
      />
      <Tab.Screen
        name="Game"
        component={GameScreen}
        options={{
          tabBarLabel: t('game.classic36'),
          tabBarIcon: ({ color }) => (
            <View style={{ width: 24, height: 24, backgroundColor: color }} />
          )
        }}
      />
      <Tab.Screen
        name="Store"
        component={StoreScreen}
        options={{
          tabBarLabel: t('store.tokenPacks'),
          tabBarIcon: ({ color }) => (
            <View style={{ width: 24, height: 24, backgroundColor: color }} />
          )
        }}
      />
      <Tab.Screen
        name="VIP"
        component={VIPScreen}
        options={{
          tabBarLabel: t('store.vipBenefits'),
          tabBarIcon: ({ color }) => (
            <View style={{ width: 24, height: 24, backgroundColor: color }} />
          )
        }}
      />
      <Tab.Screen
        name="Settings"
        component={SettingsScreen}
        options={{
          tabBarLabel: t('settings.settings'),
          tabBarIcon: ({ color }) => (
            <View style={{ width: 24, height: 24, backgroundColor: color }} />
          )
        }}
      />
    </Tab.Navigator>
  );
};

export default function App() {
  const [appReady, setAppReady] = useState(false);
  const { isAuthenticated, hydrate } = useGameStore();
  const { i18n } = useTranslation();

  useEffect(() => {
    const initApp = async () => {
      try {
        await hydrate();
        await i18n.loadNamespaces(['translation']);
      } catch (error) {
        console.error('Error initializing app:', error);
      } finally {
        setAppReady(true);
        await SplashScreen.hideAsync();
      }
    };

    initApp();
  }, [i18n]);

  if (!appReady) {
    return (
      <View
        style={{
          flex: 1,
          backgroundColor: colors.background.primary,
          justifyContent: 'center',
          alignItems: 'center'
        }}
      >
        <ActivityIndicator size="large" color={colors.accent.gold} />
      </View>
    );
  }

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaView style={{ flex: 1, backgroundColor: colors.background.primary }}>
        <StatusBar barStyle="light-content" backgroundColor={colors.background.primary} />
        <NavigationContainer>
          <Stack.Navigator
            screenOptions={{
              headerShown: false,
              animationEnabled: true,
              gestureEnabled: true,
              cardStyle: { backgroundColor: colors.background.primary }
            }}
          >
            {!isAuthenticated ? (
              <>
                <Stack.Screen
                  name="AgeGate"
                  component={AgeGateScreen}
                  options={{ gestureEnabled: false }}
                />
                <Stack.Screen
                  name="Auth"
                  component={AuthScreen}
                  options={{ gestureEnabled: false }}
                />
              </>
            ) : (
              <Stack.Screen
                name="MainApp"
                component={MainTabs}
                options={{ gestureEnabled: false }}
              />
            )}
          </Stack.Navigator>
        </NavigationContainer>
      </SafeAreaView>
    </GestureHandlerRootView>
  );
}

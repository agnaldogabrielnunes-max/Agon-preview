import 'react-native-gesture-handler';

import React, { useMemo } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useColorScheme } from 'react-native';
import { useFonts } from 'expo-font';
import Ionicons from '@expo/vector-icons/Ionicons';

import { getTheme } from './lib/theme';
import { HomeScreen } from './screens/HomeScreen';
import { StoreScreen } from './screens/StoreScreen';
import { SocialFeedScreen } from './screens/SocialFeedScreen';
import { LeadsScreen } from './screens/LeadsScreen';
import { CartScreen } from './screens/CartScreen';
import { ProfileScreen } from './screens/ProfileScreen';
import { DashboardScreen } from './screens/DashboardScreen';
import { AdminScreen } from './screens/AdminScreen';
import { EventsScreen } from './screens/EventsScreen';
import { CourseDetailScreen } from './screens/CourseDetailScreen';
import { MentorshipDetailScreen } from './screens/MentorshipDetailScreen';
import { CheckoutScreen } from './screens/CheckoutScreen';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

function Tabs({ theme }: { theme: ReturnType<typeof getTheme> }) {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerStyle: { backgroundColor: theme.colors.card },
        headerTitleStyle: { fontWeight: '900' },
        headerTintColor: theme.colors.text,
        tabBarStyle: {
          backgroundColor: theme.colors.card,
          borderTopColor: theme.colors.border,
        },
        tabBarActiveTintColor: theme.colors.primary,
        tabBarInactiveTintColor: theme.colors.muted,
        tabBarIcon: ({ color, size, focused }) => {
          const name = (() => {
            switch (route.name) {
              case 'Início':       return focused ? 'home'             : 'home-outline';
              case 'Loja':        return focused ? 'storefront'        : 'storefront-outline';
              case 'Eventos':     return focused ? 'calendar'          : 'calendar-outline';
              case 'Social':      return focused ? 'chatbubbles'       : 'chatbubbles-outline';
              case 'Pré-inscrição': return focused ? 'mail'            : 'mail-outline';
              case 'Carrinho':    return focused ? 'cart'              : 'cart-outline';
              case 'Perfil':      return focused ? 'person'            : 'person-outline';
              case 'Dashboard':   return focused ? 'analytics'         : 'analytics-outline';
              case 'Admin':       return focused ? 'construct'         : 'construct-outline';
              default:            return 'ellipse';
            }
          })() as keyof typeof Ionicons.glyphMap;
          return <Ionicons name={name} size={size} color={color} />;
        },
      })}
    >
      <Tab.Screen name="Início">
        {(props) => <HomeScreen {...props} theme={theme} />}
      </Tab.Screen>
      <Tab.Screen name="Loja">
        {(props) => <StoreScreen {...props} theme={theme} />}
      </Tab.Screen>
      <Tab.Screen name="Eventos">
        {(props) => <EventsScreen {...props} theme={theme} />}
      </Tab.Screen>
      <Tab.Screen name="Social">
        {(props) => <SocialFeedScreen {...props} theme={theme} />}
      </Tab.Screen>
      <Tab.Screen name="Pré-inscrição">
        {(props) => <LeadsScreen {...props} theme={theme} />}
      </Tab.Screen>
      <Tab.Screen name="Carrinho">
        {(props) => <CartScreen {...props} theme={theme} />}
      </Tab.Screen>
      <Tab.Screen name="Perfil">
        {(props) => <ProfileScreen {...props} theme={theme} />}
      </Tab.Screen>
      <Tab.Screen name="Dashboard">
        {(props) => <DashboardScreen {...props} theme={theme} />}
      </Tab.Screen>
      <Tab.Screen name="Admin">
        {(props) => <AdminScreen {...props} theme={theme} />}
      </Tab.Screen>
    </Tab.Navigator>
  );
}

export default function App() {
  const scheme = useColorScheme();
  const theme = useMemo(() => getTheme(scheme), [scheme]);

  const [fontsLoaded] = useFonts({
    ...Ionicons.font,
  });
  if (!fontsLoaded) return null;

  return (
    <NavigationContainer>
      <Stack.Navigator
        screenOptions={{
          headerStyle: { backgroundColor: theme.colors.card },
          headerTitleStyle: { fontWeight: '900' },
          headerTintColor: theme.colors.text,
          contentStyle: { backgroundColor: theme.colors.bg },
        }}
      >
        <Stack.Screen name="Tabs" options={{ headerShown: false }}>
          {() => <Tabs theme={theme} />}
        </Stack.Screen>
        <Stack.Screen name="DetalheCurso" options={{ title: 'Curso' }}>
          {(props) => <CourseDetailScreen {...props} theme={theme} />}
        </Stack.Screen>
        <Stack.Screen name="DetalheMentoria" options={{ title: 'Mentoria' }}>
          {(props) => <MentorshipDetailScreen {...props} theme={theme} />}
        </Stack.Screen>
        <Stack.Screen name="Checkout" options={{ title: 'Pagamento' }}>
          {(props) => <CheckoutScreen {...props} theme={theme} />}
        </Stack.Screen>
      </Stack.Navigator>
    </NavigationContainer>
  );
}

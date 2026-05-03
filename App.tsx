import React, { useEffect, useState } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { View, ActivityIndicator } from 'react-native';
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from './src/config/firebase';
import { Colors } from './src/constants/colors';
import { ScanLine, MessageCircle, MapPin, UserCircle } from 'lucide-react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

import DetectarScreen from './src/screens/DetectarScreen';
import AsistenteScreen from './src/screens/AsistenteScreen';
import ConsultoriosScreen from './src/screens/ConsultoriosScreen';
import PerfilScreen from './src/screens/PerfilScreen';
import LoginScreen from './src/screens/LoginScreen';
import RegistroScreen from './src/screens/RegistroScreen';
import OnboardingScreen from './src/screens/OnboardingScreen';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

function AppTabs() {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: Colors.fondoTarjeta,
          borderTopColor: Colors.borde,
          borderTopWidth: 1,
          height: 80,
          paddingBottom: 16,
          paddingTop: 8,
        },
        tabBarActiveTintColor: Colors.azulPrimario,
        tabBarInactiveTintColor: Colors.textoGris,
        tabBarLabelStyle: { fontSize: 11, fontWeight: '600' },
      }}
    >
      <Tab.Screen name="Detectar" component={DetectarScreen}
        options={{ tabBarIcon: ({ color, size }) => <ScanLine color={color} size={size} strokeWidth={1.8} /> }} />
      <Tab.Screen name="Asistente" component={AsistenteScreen}
        options={{ tabBarIcon: ({ color, size }) => <MessageCircle color={color} size={size} strokeWidth={1.8} /> }} />
      <Tab.Screen name="Consultorios" component={ConsultoriosScreen}
        options={{ tabBarIcon: ({ color, size }) => <MapPin color={color} size={size} strokeWidth={1.8} /> }} />
      <Tab.Screen name="Perfil" component={PerfilScreen}
        options={{ tabBarIcon: ({ color, size }) => <UserCircle color={color} size={size} strokeWidth={1.8} /> }} />
    </Tab.Navigator>
  );
}

function AuthStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Login" component={LoginScreen} />
      <Stack.Screen name="Registro" component={RegistroScreen} />
    </Stack.Navigator>
  );
}

export default function App() {
  const [sesionActiva, setSesionActiva] = useState<boolean | null>(null);
  const [onboardingVisto, setOnboardingVisto] = useState<boolean | null>(null);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (user) => {
      setSesionActiva(!!user);
    });
    verificarOnboarding();
    return () => unsub();
  }, []);

  const verificarOnboarding = async () => {
    const visto = await AsyncStorage.getItem('onboarding_completado');
    setOnboardingVisto(!!visto);
  };

  const onOnboardingTerminado = () => {
    setOnboardingVisto(true);
  };

  if (sesionActiva === null || onboardingVisto === null) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: Colors.fondo }}>
        <ActivityIndicator color={Colors.azulPrimario} size="large" />
      </View>
    );
  }

  // Mostrar onboarding solo la primera vez
  if (!onboardingVisto) {
    return <OnboardingScreen onTerminar={onOnboardingTerminado} />;
  }

  return (
    <NavigationContainer>
      {sesionActiva ? <AppTabs /> : <AuthStack />}
    </NavigationContainer>
  );
}
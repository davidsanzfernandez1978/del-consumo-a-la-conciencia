import React from 'react';
import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAuthStore } from '../../src/store/authStore';
import { COLORS } from '../../src/constants/theme';

export default function MainLayout() {
  const { user } = useAuthStore();
  const isFamily = user?.profile_type === 'family';

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: COLORS.primary,
        tabBarInactiveTintColor: COLORS.textMuted,
        tabBarStyle: {
          backgroundColor: COLORS.surface,
          borderTopColor: COLORS.border,
          paddingTop: 8,
          paddingBottom: 8,
          height: 65,
        },
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '500',
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Inicio',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="home-outline" size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="programming"
        options={{
          title: 'Programación',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="calendar-outline" size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="feelings"
        options={{
          title: isFamily ? 'Mi registro' : 'Libreta',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="journal-outline" size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Perfil',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="person-outline" size={size} color={color} />
          ),
        }}
      />
      {/* Pantallas ocultas de la barra de tabs pero accesibles desde navegación */}
      <Tabs.Screen
        name="tools"
        options={{
          href: null,
          title: 'Herramientas',
        }}
      />
      <Tabs.Screen
        name="trusted-people"
        options={{
          href: null,
          title: 'Personas de Confianza',
        }}
      />
      <Tabs.Screen
        name="decisions"
        options={{
          href: null,
          title: 'Decisiones Irrelevantes',
        }}
      />
      <Tabs.Screen
        name="thought-reconstruction"
        options={{
          href: null,
          title: 'Reconstrucción del Pensamiento',
        }}
      />
      <Tabs.Screen
        name="consequences"
        options={{
          href: null,
          title: 'Consecuencias Negativas',
        }}
      />
      <Tabs.Screen
        name="goals"
        options={{
          href: null,
          title: 'Mis Ilusiones',
        }}
      />
      <Tabs.Screen
        name="stories"
        options={{
          href: null,
          title: 'Relatos',
        }}
      />
      <Tabs.Screen
        name="progress"
        options={{
          href: null,
          title: 'Mi Progreso',
        }}
      />
      <Tabs.Screen
        name="resources"
        options={{
          href: null,
          title: 'Recursos',
        }}
      />
      <Tabs.Screen
        name="privacy"
        options={{
          href: null,
          title: 'Privacidad',
        }}
      />
      <Tabs.Screen
        name="help"
        options={{
          href: null,
          title: 'Ayuda',
        }}
      />
      <Tabs.Screen
        name="sessions"
        options={{
          href: null,
          title: 'Sesiones',
        }}
      />
      <Tabs.Screen
        name="toolbox"
        options={{
          href: null,
          title: 'Caja de Herramientas',
        }}
      />
      <Tabs.Screen
        name="cravings"
        options={{
          href: null,
          title: 'Deseos de Consumo',
        }}
      />
      <Tabs.Screen
        name="self-check"
        options={{
          href: null,
          title: 'Mini-chequeo',
        }}
      />
      <Tabs.Screen
        name="admin"
        options={{
          href: null,
          title: 'Administración',
        }}
      />
      <Tabs.Screen
        name="suggestions"
        options={{
          href: null,
          title: 'Sugerencias',
        }}
      />
    </Tabs>
  );
}

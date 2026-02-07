import React, { useState, useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { StatusBar } from 'expo-status-bar';
import * as SecureStore from 'expo-secure-store';

// Screens
import LoginScreen from './src/screens/LoginScreen';
import CardsScreen from './src/screens/CardsScreen';
import ScanScreen from './src/screens/ScanScreen';
import ApproveScreen from './src/screens/ApproveScreen';

const Stack = createNativeStackNavigator();

export default function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    checkLoginStatus();
  }, []);

  const checkLoginStatus = async () => {
    try {
      const token = await SecureStore.getItemAsync('jwt');
      setIsLoggedIn(!!token);
    } catch (error) {
      setIsLoggedIn(false);
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return null; // Or a splash screen
  }

  return (
    <NavigationContainer>
      <StatusBar style="light" />
      <Stack.Navigator
        initialRouteName={isLoggedIn ? 'Home' : 'Login'}
        screenOptions={{
          headerStyle: {
            backgroundColor: '#101F37',
          },
          headerTintColor: '#E5E5E5',
          headerTitleStyle: {
            fontWeight: 'bold',
          },
          animation: 'slide_from_right',
        }}
      >
        <Stack.Screen 
          name="Login" 
          component={LoginScreen} 
          options={{ 
            headerShown: false,
            gestureEnabled: false,
          }}
        />
        <Stack.Screen 
          name="Home" 
          component={CardsScreen} 
          options={{ 
            title: 'Cards',
            headerBackVisible: false,
            gestureEnabled: false,
          }}
        />
        <Stack.Screen 
          name="Scan" 
          component={ScanScreen}
          options={{ 
            title: 'Scan QR Code',
            headerBackTitle: 'Back'
          }}
        />
        <Stack.Screen 
          name="Approve" 
          component={ApproveScreen}
          options={{ 
            title: 'Approve 2FA',
            headerBackTitle: 'Back'
          }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

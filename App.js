// App.js
import React from 'react';
import { Image } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

// Screens
import MessageScreen from './screens/Message';
import GroupScreen from './screens/Group';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

// ── Tab screen wrappers (each gets its own stack) ──
function MessageStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen 
        name="MessageHome" 
        component={MessageScreen} 
      />
      {/* Later you can add: <Stack.Screen name="Details" ... /> */}
    </Stack.Navigator>
  );
}

function GroupStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen 
        name="GroupHome" 
        component={GroupScreen} 
      />
      {/* Later: add group detail, confirmation, etc. */}
    </Stack.Navigator>
  );
}

// ── Main App ──
export default function App() {
  return (
    <NavigationContainer>
      <Tab.Navigator
        initialRouteName="SendMessage"
        screenOptions={{
          headerShown: false,           // hide top header for tabs
          tabBarActiveTintColor: '#007AFF',
          tabBarInactiveTintColor: 'gray',
          tabBarStyle: { backgroundColor: '#fff' },
        }}
      >
        <Tab.Screen
          name="SendMessage"
          component={MessageStack}
          options={{
            title: 'Send Message',
            tabBarIcon: ({ color, focused, size }) => (
              <Image
                source={require('./assets/message.png')}
                style={{
                  width: size,
                  height: size,
                  tintColor: focused ? '#007AFF' : 'gray',
                }}
                resizeMode="contain"
              />
            ),
            // tabBarBadge: 3,          // optional later
          }}
        />

        <Tab.Screen
          name="AddGroup"
          component={GroupStack}
          options={{
            title: 'Add Group',
            tabBarIcon: ({ color, focused, size }) => (
              <Image
                source={require('./assets/group.png')}
                style={{
                  width: size,
                  height: size,
                  tintColor: focused ? '#007AFF' : 'gray',
                }}
                resizeMode="contain"
              />
            ),
          }}
        />
      </Tab.Navigator>
    </NavigationContainer>
  );
}
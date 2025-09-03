import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import React from 'react';
import { Ionicons } from '@expo/vector-icons';
import HistoryScreen from '../screens/HistoryScreen';
import HomeScreen from '../screens/HomeScreen';
import StatsScreen from '@/screens/StatsScreen';

const Tab = createBottomTabNavigator();

export default function BottomTabNavigator() {
  return (
    <Tab.Navigator
     initialRouteName="Home"
      screenOptions={({ route }) => ({
        tabBarActiveTintColor: '#2e7d32',
        tabBarInactiveTintColor: 'gray',
        headerTitleAlign: 'center',
        tabBarIcon: ({ focused, color, size }) => {
          let iconName: keyof typeof Ionicons.glyphMap = 'ellipse';

          if (route.name === 'History') {
            iconName = focused ? "time" : "time-outline";
          } else if (route.name === 'Home') {
            iconName = focused ? "home" : "home-outline";
          } else if (route.name === 'Stats') {
            iconName = focused ? "stats-chart" : "stats-chart-outline";
          } 
          return <Ionicons name={iconName} size={size} color={color} />;
        },
      })}
    >
    
    <Tab.Screen 
        name="Stats" 
        component={StatsScreen} 
        options={{ title: 'Stats' }} 
      />

      <Tab.Screen 
        name="Home" 
        component={HomeScreen} 
        options={{ title: 'Home' }} 
      />

      <Tab.Screen 
        name="History" 
        component={HistoryScreen} 
        options={{ title: 'History', headerShown: true }} 
      />      
    </Tab.Navigator>
  );
}

import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import BottomTabNavigator from './BottomTabNavigator';

import { RootStackParamList } from '../types/navigation';
import StatsScreen from '@/screens/StatsScreen';
import HistoryScreen from '@/screens/HistoryScreen';
import EmojiScreen from "../screens/EmojiScreen";
import EmojiCategory from '@/screens/EmojiCategory';
import HomeScreen from '@/screens/HomeScreen';


const Stack = createNativeStackNavigator<RootStackParamList>();

export default function RootLayout() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      {/* Main tabs */}
      <Stack.Screen name="MainTabs" component={BottomTabNavigator} />
      <Stack.Screen name="Emoji" component={EmojiScreen} />
      <Stack.Screen name="EmojiCategory" component={EmojiCategory} />
      
      <Stack.Screen name="Stats" component={StatsScreen} />
      {/* Hidden screen */}
    
      <Stack.Screen name="History" component={HistoryScreen} />
       
    </Stack.Navigator>
  );
}




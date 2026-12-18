import React,{useEffect} from 'react';
import {Text} from 'react-native';
import {NavigationContainer,DarkTheme} from '@react-navigation/native';
import {createBottomTabNavigator} from '@react-navigation/bottom-tabs';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import {StatusBar} from 'expo-status-bar';
import {colors} from './src/theme/colors';
import {HomeScreen} from './src/screens/HomeScreen';
import {SearchScreen} from './src/screens/SearchScreen';
import {WatchlistScreen} from './src/screens/WatchlistScreen';
import {ProfileScreen} from './src/screens/ProfileScreen';
import {MovieDetailsScreen} from './src/screens/MovieDetailsScreen';
import {PlayerScreen} from './src/screens/PlayerScreen';
import {SeriesScreen} from './src/screens/SeriesScreen';
import {SeriesDetailsScreen} from './src/screens/SeriesDetailsScreen';
import {AdminScreen} from './src/screens/AdminScreen';
import {ForYouScreen} from './src/screens/ForYouScreen';
import {useUser} from './src/store/user';

const Tabs=createBottomTabNavigator();
const Stack=createNativeStackNavigator();
function Icon({name,color}:{name:string;color:string}){
 const glyphs:Record<string,string>={Home:'⌂',Search:'⌕',ForYou:'✦',Series:'▣',Watchlist:'♡',Profile:'◉'};
 return <Text style={{fontSize:22,color,fontWeight:'700'}}>{glyphs[name]||'•'}</Text>;
}
function MainTabs(){
 return <Tabs.Navigator screenOptions={({route})=>({
  headerShown:false,tabBarActiveTintColor:colors.accent,tabBarInactiveTintColor:colors.muted,
  tabBarStyle:{backgroundColor:colors.surface,borderTopColor:colors.border,height:66,paddingTop:8,paddingBottom:9},
  tabBarLabelStyle:{fontSize:10,fontWeight:'700'},
  tabBarIcon:({color})=><Icon name={route.name} color={color}/>
 })}>
  <Tabs.Screen name="Home" component={HomeScreen} options={{title:'خانه'}}/>
  <Tabs.Screen name="Search" component={SearchScreen} options={{title:'جستجو'}}/>
  <Tabs.Screen name="ForYou" component={ForYouScreen} options={{title:'پیشنهادها'}}/>
  <Tabs.Screen name="Series" component={SeriesScreen} options={{title:'سریال‌ها'}}/>
  <Tabs.Screen name="Watchlist" component={WatchlistScreen} options={{title:'لیست تماشا'}}/>
  <Tabs.Screen name="Profile" component={ProfileScreen} options={{title:'حساب من'}}/>
 </Tabs.Navigator>;
}
export default function App(){
 const restoreSession=useUser(state=>state.restoreSession);
 useEffect(()=>{restoreSession();},[restoreSession]);
 return <>
  <StatusBar style="light"/>
  <NavigationContainer theme={{...DarkTheme,colors:{...DarkTheme.colors,background:colors.background,card:colors.surface,text:colors.text,border:colors.border,primary:colors.accent}}}>
   <Stack.Navigator>
    <Stack.Screen name="MainTabs" component={MainTabs} options={{headerShown:false}}/>
    <Stack.Screen name="MovieDetails" component={MovieDetailsScreen} options={{title:'جزئیات فیلم',headerTintColor:colors.text,headerStyle:{backgroundColor:colors.background},headerShadowVisible:false}}/>
    <Stack.Screen name="SeriesDetails" component={SeriesDetailsScreen} options={{title:'جزئیات سریال',headerTintColor:colors.text,headerStyle:{backgroundColor:colors.background},headerShadowVisible:false}}/>
    <Stack.Screen name="Admin" component={AdminScreen} options={{title:'مدیریت کاتالوگ',headerTintColor:colors.text,headerStyle:{backgroundColor:colors.background},headerShadowVisible:false}}/>
    <Stack.Screen name="Player" component={PlayerScreen} options={{title:'پخش‌کننده',headerTintColor:colors.text,headerStyle:{backgroundColor:colors.background},headerShadowVisible:false}}/>
   </Stack.Navigator>
  </NavigationContainer>
 </>;
}

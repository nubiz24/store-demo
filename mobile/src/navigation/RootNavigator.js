import React, { useEffect, useRef } from 'react';
import { Platform, StyleSheet, Text, View } from 'react-native';
import { DefaultTheme, NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';

import LoginScreen from '../screens/LoginScreen';
import RegisterScreen from '../screens/RegisterScreen';
import HomeScreen from '../screens/HomeScreen';
import ProductDetailScreen from '../screens/ProductDetailScreen';
import CartScreen from '../screens/CartScreen';
import ProfileScreen from '../screens/ProfileScreen';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { colors, radius, spacing } from '../theme';

const RootStack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

const navTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    background: colors.bg,
    card: colors.surface,
    text: colors.text,
    primary: colors.primary,
    border: colors.border,
  },
};

function CartTabIcon({ focused, size }) {
  const { itemCount } = useCart();
  return (
    <View style={styles.iconWrap}>
      <Ionicons
        name={focused ? 'cart' : 'cart-outline'}
        size={size}
        color={focused ? colors.primary : colors.textFaint}
      />
      {itemCount > 0 ? (
        <View style={styles.badge}>
          <Text style={styles.badgeText}>{itemCount > 9 ? '9+' : itemCount}</Text>
        </View>
      ) : null}
    </View>
  );
}

function ShopTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textFaint,
        tabBarStyle: styles.tabBar,
        tabBarLabelStyle: styles.tabBarLabel,
        tabBarIcon: ({ focused, color, size }) => {
          if (route.name === 'Cart') return <CartTabIcon focused={focused} size={size} />;
          const icons = {
            Home: focused ? 'home' : 'home-outline',
            Profile: focused ? 'person' : 'person-outline',
          };
          return <Ionicons name={icons[route.name]} size={size} color={color} />;
        },
      })}
    >
      <Tab.Screen name="Home" component={HomeScreen} options={{ title: 'Cửa hàng' }} />
      <Tab.Screen name="Cart" component={CartScreen} options={{ title: 'Giỏ hàng' }} />
      <Tab.Screen name="Profile" component={ProfileScreen} options={{ title: 'Cá nhân' }} />
    </Tab.Navigator>
  );
}

/**
 * Một stack duy nhất: Login/Register + Main(3 tab) + ProductDetail.
 * Khách chưa đăng nhập vẫn xem được danh sách & chi tiết sản phẩm (API public),
 * chỉ giỏ hàng là cần token. Login/logout sẽ reset nav về màn phù hợp.
 */
export default function RootNavigator() {
  const { isAuthenticated, booting } = useAuth();
  const navRef = useRef(null);

  useEffect(() => {
    if (booting) return;
    navRef.current?.reset({
      index: 0,
      routes: [{ name: isAuthenticated ? 'Main' : 'Login' }],
    });
  }, [isAuthenticated, booting]);

  if (booting) {
    return (
      <View style={styles.splash}>
        <Ionicons name="flash" size={44} color={colors.accent} />
        <Text style={styles.splashTitle}>GMJ Sport</Text>
        <Text style={styles.splashText}>Đang khởi động...</Text>
      </View>
    );
  }

  return (
    <NavigationContainer ref={navRef} theme={navTheme}>
      <RootStack.Navigator
        initialRouteName={isAuthenticated ? 'Main' : 'Login'}
        screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.bg } }}
      >
        <RootStack.Screen name="Login" component={LoginScreen} />
        <RootStack.Screen name="Register" component={RegisterScreen} />
        <RootStack.Screen name="Main" component={ShopTabs} />
        <RootStack.Screen
          name="ProductDetail"
          component={ProductDetailScreen}
          options={{
            headerShown: true,
            title: 'Chi tiết sản phẩm',
            headerTitleAlign: 'center',
            headerBackTitle: ' Quay lại',
            headerStyle: { backgroundColor: colors.surface },
            headerTintColor: colors.text,
            headerTitleStyle: { fontWeight: '800', fontSize: 15 },
          }}
        />
      </RootStack.Navigator>
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  splash: {
    flex: 1,
    backgroundColor: colors.dark,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
  },
  splashTitle: { color: colors.white, fontSize: 22, fontWeight: '900' },
  splashText: { color: colors.primaryTint, fontSize: 13 },
  tabBar: {
    backgroundColor: colors.surface,
    borderTopColor: colors.border,
    height: Platform.OS === 'ios' ? 84 : 62,
    paddingTop: 6,
  },
  tabBarLabel: { fontSize: 11, fontWeight: '600' },
  iconWrap: { position: 'relative' },
  badge: {
    position: 'absolute',
    top: -6,
    right: -10,
    minWidth: 17,
    height: 17,
    paddingHorizontal: 4,
    borderRadius: radius.pill,
    backgroundColor: colors.danger,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeText: { color: colors.white, fontSize: 10, fontWeight: '800' },
});

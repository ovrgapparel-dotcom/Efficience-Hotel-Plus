import React, { useState, useContext, useRef, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Animated, ActivityIndicator, Alert, Dimensions } from 'react-native';
import { FontAwesome5 } from '@expo/vector-icons';
import { AuthContext } from '../context/AuthContext';
import { ThemeContext } from '../context/ThemeContext';
import { LinearGradient } from 'expo-linear-gradient';

export default function LoginScreen({ navigation }) {
  const { loginWithEmail } = useContext(AuthContext);
  const { isDark, colors, toggleTheme } = useContext(ThemeContext);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(30)).current;

  // Cinematic Entrance 
  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 1000, useNativeDriver: true }),
      Animated.spring(translateY, { toValue: 0, friction: 6, tension: 40, useNativeDriver: true }),
    ]).start();
  }, []);

  const handleLogin = async () => {
    if(!email || !password) return Alert.alert("Erreur", "Veuillez remplir tous les champs.");
    try {
      setIsLoading(true);
      await loginWithEmail(email, password);
    } catch(e) {
      Alert.alert("Accès Refusé", e.message || "Identifiants invalides");
      setIsLoading(false);
    }
  };

  return (
    <LinearGradient colors={[colors.background || '#111', colors.card || '#1a1a1a']} style={styles.container}>
      <TouchableOpacity style={styles.themeToggle} onPress={toggleTheme}>
        <FontAwesome5 name={isDark ? "sun" : "moon"} size={22} color={colors.textMuted || '#888'} />
      </TouchableOpacity>

      <Animated.View style={[styles.loginBox, { opacity: fadeAnim, transform: [{ translateY }], backgroundColor: colors.card, borderColor: colors.border }]}>
        <FontAwesome5 name="building" size={48} color={colors.primary} style={{ alignSelf: 'center', marginBottom: 20 }} />
        <Text style={[styles.title, { color: colors.text }]}>Efficience Hotel <Text style={{ color: colors.secondary }}>+</Text></Text>
        <Text style={[styles.subtitle, { color: colors.textMuted }]}>Enterprise Multi-Property Portal</Text>
        
        <View style={styles.inputContainer}>
          <FontAwesome5 name="envelope" size={16} color={colors.textMuted} style={styles.inputIcon} />
          <TextInput
            style={[styles.input, { color: colors.text, borderColor: colors.border, backgroundColor: 'rgba(255,255,255,0.03)' }]}
            placeholder="Adresse Email Gouvernance"
            placeholderTextColor={colors.textMuted}
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
          />
        </View>

        <View style={styles.inputContainer}>
          <FontAwesome5 name="lock" size={16} color={colors.textMuted} style={styles.inputIcon} />
          <TextInput
            style={[styles.input, { color: colors.text, borderColor: colors.border, backgroundColor: 'rgba(255,255,255,0.03)' }]}
            placeholder="Mot de passe Haute Sécurité"
            placeholderTextColor={colors.textMuted}
            value={password}
            onChangeText={setPassword}
            secureTextEntry
          />
        </View>

        <TouchableOpacity 
          style={[styles.loginBtn, { backgroundColor: colors.primary }]} 
          onPress={handleLogin}
          disabled={isLoading}
        >
          {isLoading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.loginText}>Connexion Cloud</Text>
          )}
        </TouchableOpacity>
        
        <Text style={{ textAlign: 'center', color: colors.textMuted, marginTop: 25, fontSize: 11 }}>PROTÉGÉ PAR SUPABASE RLS & JWT CRYPTOGRAPHY</Text>
      </Animated.View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  themeToggle: { position: 'absolute', top: 50, right: 30, padding: 10, backgroundColor: 'rgba(0,0,0,0.1)', borderRadius: 20 },
  loginBox: { width: '90%', maxWidth: 450, padding: 40, borderRadius: 20, borderWidth: 1, elevation: 15, shadowColor: '#000', shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.3, shadowRadius: 20 },
  title: { fontSize: 26, fontWeight: 'bold', textAlign: 'center', marginBottom: 5 },
  subtitle: { fontSize: 14, textAlign: 'center', marginBottom: 40, letterSpacing: 1 },
  inputContainer: { flexDirection: 'row', alignItems: 'center', marginBottom: 20, position: 'relative' },
  inputIcon: { position: 'absolute', left: 18, zIndex: 1 },
  input: { flex: 1, height: 55, borderWidth: 1, borderRadius: 12, paddingLeft: 45, paddingRight: 15, fontSize: 16 },
  loginBtn: { height: 55, borderRadius: 12, justifyContent: 'center', alignItems: 'center', marginTop: 10 },
  loginText: { color: '#fff', fontSize: 18, fontWeight: 'bold', letterSpacing: 1 }
});

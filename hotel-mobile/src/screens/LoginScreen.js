import React, { useState, useContext, useEffect, useRef } from "react";
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Image, Animated, Dimensions, ActivityIndicator, Alert } from "react-native";
import { FontAwesome5 } from "@expo/vector-icons";
import { ThemeContext } from "../context/ThemeContext";
import { AuthContext } from "../context/AuthContext";

const LOGO_OFFICIAL = require("../../assets/logo_eh_plus.png");
const { width, height } = Dimensions.get("window");

// Floating icon config for animated background
const HOTEL_ICONS = [
  { name: "bed" },
  { name: "concierge-bell" },
  { name: "utensils" },
  { name: "cocktail" },
  { name: "swimming-pool" },
  { name: "spa" },
  { name: "broom" },
  { name: "wifi" },
  { name: "shuttle-van" },
  { name: "key" },
  { name: "luggage-cart" },
  { name: "star" },
];

const ACCESS_LEVELS = [
  { role: "OWNER", label: "Propriétaire", icon: "crown", color: "#FFD700", stars: 5, desc: "Accès Multi-Propriétés" },
  { role: "MANAGER", label: "Administration", icon: "shield-alt", color: "#d4a373", stars: 4, desc: "Gestion Complète" },
  { role: "RECEPTION", label: "Service Réception", icon: "concierge-bell", color: "#64b5f6", stars: 3, desc: "Chambres & Check-in" },
  { role: "BARMAN", label: "Service Bar", icon: "cocktail", color: "#ef9a9a", stars: 2, desc: "POS & Inventaire" },
  { role: "HOUSEKEEPING", label: "Service Entretien", icon: "broom", color: "#a5d6a7", stars: 1, desc: "Nettoyage & Tâches" },
];

function FloatingIcon({ icon, delay, startX, startY }) {
  const translateY = useRef(new Animated.Value(0)).current;
  const opacity = useRef(new Animated.Value(0.04)).current;

  useEffect(() => {
    const duration = 4000 + Math.random() * 3000;
    Animated.loop(
      Animated.sequence([
        Animated.delay(delay),
        Animated.parallel([
          Animated.timing(translateY, { toValue: -40, duration, useNativeDriver: true }),
          Animated.timing(opacity, { toValue: 0.12, duration: duration / 2, useNativeDriver: true }),
        ]),
        Animated.parallel([
          Animated.timing(translateY, { toValue: 0, duration, useNativeDriver: true }),
          Animated.timing(opacity, { toValue: 0.03, duration: duration / 2, useNativeDriver: true }),
        ]),
      ])
    ).start();
  }, []);

  return (
    <Animated.View style={{
      position: "absolute",
      left: startX,
      top: startY,
      opacity,
      transform: [{ translateY }],
    }}>
      <FontAwesome5 name={icon.name} size={28} color="#8B6914" />
    </Animated.View>
  );
}

export default function LoginScreen() {
  const { colors } = useContext(ThemeContext);
  const { loginWithEmail } = useContext(AuthContext);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [showLogin, setShowLogin] = useState(false);

  // Animations
  const logoScale = useRef(new Animated.Value(0.7)).current;
  const formOpacity = useRef(new Animated.Value(0)).current;
  const formSlide = useRef(new Animated.Value(30)).current;
  const loginPanelOpacity = useRef(new Animated.Value(0)).current;
  const loginPanelSlide = useRef(new Animated.Value(20)).current;

  useEffect(() => {
    Animated.sequence([
      Animated.spring(logoScale, { toValue: 1, friction: 4, tension: 50, useNativeDriver: true }),
      Animated.parallel([
        Animated.timing(formOpacity, { toValue: 1, duration: 600, useNativeDriver: true }),
        Animated.timing(formSlide, { toValue: 0, duration: 600, useNativeDriver: true }),
      ]),
    ]).start();
  }, []);

  const showLoginPanel = () => {
    setShowLogin(true);
    loginPanelOpacity.setValue(0);
    loginPanelSlide.setValue(20);
    Animated.parallel([
      Animated.timing(loginPanelOpacity, { toValue: 1, duration: 400, useNativeDriver: true }),
      Animated.timing(loginPanelSlide, { toValue: 0, duration: 400, useNativeDriver: true }),
    ]).start();
  };

  const goBack = () => {
    setShowLogin(false);
    setEmail("");
    setPassword("");
  };

  const handleLogin = async () => {
    if (!email || !password) return Alert.alert("Erreur", "Veuillez remplir tous les champs.");
    try {
      setIsLoading(true);
      await loginWithEmail(email, password);
    } catch (e) {
      Alert.alert("Accès Refusé", e.message || "Identifiants invalides");
      setIsLoading(false);
    }
  };

  // Random positions for floating icons
  const floatingIcons = HOTEL_ICONS.map((icon, i) => ({
    icon,
    delay: i * 400,
    startX: (i % 4) * (width / 4) + Math.random() * 60,
    startY: Math.floor(i / 4) * (height / 3) + Math.random() * 100 + 50,
  }));

  return (
    <View style={styles.container}>
      {/* Animated Background */}
      {floatingIcons.map((item, i) => (
        <FloatingIcon key={i} {...item} />
      ))}
      <View style={styles.overlay} />

      {/* Content */}
      <View style={styles.content}>
        {/* Logo */}
        <Animated.View style={[styles.logoContainer, { transform: [{ scale: logoScale }] }]}>
          <Image source={LOGO_OFFICIAL} style={styles.logo} resizeMode="contain" />
        </Animated.View>
        <Text style={styles.title}>Intelligence Exécutive Hôtelière</Text>
        <Text style={styles.subtitle}>Plateforme Multi-Propriétés Cloud</Text>
        <View style={styles.divider} />

        {/* STEP 1: Access Level Display + Login Button */}
        {!showLogin && (
          <Animated.View style={{ opacity: formOpacity, transform: [{ translateY: formSlide }], alignItems: 'center', width: '100%' }}>
            <Text style={styles.stepLabel}>Niveaux d'Accès Disponibles</Text>
            <View style={styles.rolesGrid}>
              {ACCESS_LEVELS.map((item) => (
                <View
                  key={item.role}
                  style={[styles.roleCard, { borderColor: item.color + '50' }]}
                >
                  <FontAwesome5 name={item.icon} size={24} color={item.color} />
                  <Text style={[styles.roleLabel, { color: item.color }]}>{item.label}</Text>
                  <View style={styles.starsRow}>
                    {[...Array(item.stars)].map((_, i) => (
                      <FontAwesome5 key={i} name="star" solid size={8} color={item.color} />
                    ))}
                  </View>
                  <Text style={styles.roleDesc}>{item.desc}</Text>
                </View>
              ))}
            </View>

            {/* Cloud Login Button */}
            <TouchableOpacity style={styles.loginButton} onPress={showLoginPanel} activeOpacity={0.8}>
              <FontAwesome5 name="cloud" size={16} color="#0a0a0f" style={{ marginRight: 10 }} />
              <Text style={styles.loginButtonText}>Connexion Cloud Sécurisée</Text>
            </TouchableOpacity>
          </Animated.View>
        )}

        {/* STEP 2: Email/Password Entry */}
        {showLogin && (
          <Animated.View style={{ opacity: loginPanelOpacity, transform: [{ translateY: loginPanelSlide }], alignItems: 'center', width: '100%' }}>
            
            {/* Back button */}
            <TouchableOpacity onPress={goBack} style={styles.backBtn}>
              <FontAwesome5 name="arrow-left" size={14} color="#d4a373" />
              <Text style={styles.backText}>Retour</Text>
            </TouchableOpacity>

            {/* Login Form Card */}
            <View style={styles.loginCard}>
              <FontAwesome5 name="lock" size={28} color="#d4a373" style={{ marginBottom: 15 }} />
              <Text style={styles.loginCardTitle}>Authentification Cloud</Text>
              <Text style={styles.loginCardSubtitle}>Protégé par Supabase RLS & JWT</Text>

              <View style={styles.inputContainer}>
                <FontAwesome5 name="envelope" size={14} color="#8B6914" style={styles.inputIcon} />
                <TextInput
                  style={styles.input}
                  placeholder="Adresse Email Gouvernance"
                  placeholderTextColor="rgba(139, 105, 20, 0.4)"
                  value={email}
                  onChangeText={setEmail}
                  keyboardType="email-address"
                  autoCapitalize="none"
                />
              </View>

              <View style={styles.inputContainer}>
                <FontAwesome5 name="key" size={14} color="#8B6914" style={styles.inputIcon} />
                <TextInput
                  style={styles.input}
                  placeholder="Mot de passe Haute Sécurité"
                  placeholderTextColor="rgba(139, 105, 20, 0.4)"
                  value={password}
                  onChangeText={setPassword}
                  secureTextEntry
                />
              </View>

              <TouchableOpacity 
                style={styles.submitBtn} 
                onPress={handleLogin}
                disabled={isLoading}
                activeOpacity={0.8}
              >
                {isLoading ? (
                  <ActivityIndicator color="#0a0a0f" />
                ) : (
                  <>
                    <FontAwesome5 name="sign-in-alt" size={16} color="#0a0a0f" style={{ marginRight: 8 }} />
                    <Text style={styles.submitText}>Connexion Cloud</Text>
                  </>
                )}
              </TouchableOpacity>
            </View>
          </Animated.View>
        )}

        {/* Footer */}
        <View style={styles.footer}>
          <Text style={styles.footerText}>Accès Restreint au Personnel Autorisé</Text>
          <Text style={styles.footerSubtext}>Efficience Hotel + │ Cloud Enterprise Platform</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1a1408',
    overflow: 'hidden',
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    // Golden gradient overlay
    backgroundColor: 'rgba(26, 20, 8, 0.8)',
  },
  content: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
    zIndex: 10,
  },
  logoContainer: {
    alignItems: "center",
    marginBottom: 5,
    position: 'relative',
  },
  logo: {
    width: 320,
    height: 220,
  },
  title: {
    fontSize: 18,
    fontWeight: "300",
    color: "#d4a373",
    textAlign: "center",
    letterSpacing: 2,
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 12,
    fontWeight: "600",
    color: "#FFD700",
    textAlign: "center",
    letterSpacing: 3,
    textTransform: 'uppercase',
    marginBottom: 15,
  },
  divider: {
    width: 80,
    height: 2,
    backgroundColor: "#d4a373",
    marginBottom: 25,
    borderRadius: 1,
  },
  stepLabel: {
    color: "#d4a373",
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 20,
    letterSpacing: 0.5,
  },
  rolesGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    gap: 10,
    maxWidth: 620,
    marginBottom: 25,
  },
  roleCard: {
    width: 115,
    paddingVertical: 16,
    paddingHorizontal: 8,
    borderRadius: 14,
    borderWidth: 1,
    backgroundColor: "rgba(212, 163, 115, 0.06)",
    alignItems: "center",
    gap: 6,
  },
  roleLabel: {
    fontSize: 10,
    fontWeight: "700",
    textAlign: "center",
    letterSpacing: 0.3,
  },
  starsRow: {
    flexDirection: 'row',
    gap: 3,
  },
  roleDesc: {
    fontSize: 8,
    color: 'rgba(212, 163, 115, 0.5)',
    textAlign: 'center',
    fontStyle: 'italic',
  },
  loginButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFD700',
    paddingVertical: 16,
    paddingHorizontal: 40,
    borderRadius: 14,
    elevation: 8,
    shadowColor: '#FFD700',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
  },
  loginButtonText: {
    color: '#0a0a0f',
    fontSize: 16,
    fontWeight: '800',
    letterSpacing: 1,
  },
  backBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 20,
    padding: 8,
  },
  backText: {
    color: "#d4a373",
    fontSize: 13,
    fontWeight: "600",
  },
  loginCard: {
    width: '90%',
    maxWidth: 420,
    padding: 35,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(212, 163, 115, 0.2)',
    backgroundColor: 'rgba(26, 20, 8, 0.9)',
    alignItems: 'center',
  },
  loginCardTitle: {
    color: '#d4a373',
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 4,
  },
  loginCardSubtitle: {
    color: 'rgba(212, 163, 115, 0.4)',
    fontSize: 10,
    letterSpacing: 1,
    textTransform: 'uppercase',
    marginBottom: 25,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
    marginBottom: 15,
    position: 'relative',
  },
  inputIcon: {
    position: 'absolute',
    left: 16,
    zIndex: 1,
  },
  input: {
    flex: 1,
    height: 50,
    borderWidth: 1,
    borderColor: 'rgba(212, 163, 115, 0.25)',
    borderRadius: 12,
    paddingLeft: 45,
    paddingRight: 15,
    fontSize: 15,
    color: '#d4a373',
    backgroundColor: 'rgba(212, 163, 115, 0.05)',
  },
  submitBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
    height: 52,
    backgroundColor: '#FFD700',
    borderRadius: 12,
    marginTop: 10,
    elevation: 6,
    shadowColor: '#FFD700',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  submitText: {
    color: '#0a0a0f',
    fontSize: 16,
    fontWeight: '800',
    letterSpacing: 1,
  },
  footer: {
    position: "absolute",
    bottom: 25,
    alignItems: "center",
  },
  footerText: {
    color: "rgba(212, 163, 115, 0.25)",
    fontSize: 11,
    letterSpacing: 1,
    marginBottom: 4,
  },
  footerSubtext: {
    color: "rgba(255, 215, 0, 0.2)",
    fontSize: 9,
    letterSpacing: 2,
    textTransform: 'uppercase',
  },
});

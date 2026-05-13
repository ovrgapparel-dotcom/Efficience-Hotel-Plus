import React, { useState, useContext } from "react";
import { View, Text, StyleSheet, Modal, TouchableOpacity, TextInput, Alert } from "react-native";
import { FontAwesome5 } from "@expo/vector-icons";
import { AuthContext } from "../context/AuthContext";
import { ThemeContext } from "../context/ThemeContext";

const ACCESS_LEVELS = [
  { role: "OWNER", label: "Propriétaire", icon: "crown", color: "#FFD700" },
  { role: "MANAGER", label: "Administration", icon: "shield-alt", color: "#d4a373" },
  { role: "RECEPTION", label: "Service Réception", icon: "concierge-bell", color: "#64b5f6" },
  { role: "BARMAN", label: "Service Bar", icon: "cocktail", color: "#ef9a9a" },
  { role: "HOUSEKEEPING", label: "Service Entretien", icon: "broom", color: "#a5d6a7" },
];

export default function RoleSwitcherModal({ visible, onClose, onSwitch }) {
  const { pins } = useContext(AuthContext);
  const { colors, isDark } = useContext(ThemeContext);
  const [selectedRole, setSelectedRole] = useState(null);
  const [pinInput, setPinInput] = useState("");

  const handleVerify = () => {
    if (!selectedRole) return;
    if (pins[selectedRole.role] === pinInput) {
      onSwitch(selectedRole.role);
      setSelectedRole(null);
      setPinInput("");
      onClose();
    } else {
      Alert.alert("Accès Refusé", "Code PIN incorrect.");
      setPinInput("");
    }
  };

  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={styles.overlay}>
        <View style={[styles.modal, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.title, { color: colors.text }]}>Sélecteur de Service</Text>
          <Text style={[styles.subtitle, { color: colors.textMuted }]}>Authentification par PIN requise</Text>

          {!selectedRole ? (
            <View style={styles.grid}>
              {ACCESS_LEVELS.map(level => (
                <TouchableOpacity 
                  key={level.role} 
                  style={[styles.roleCard, { borderColor: level.color + '40' }]}
                  onPress={() => setSelectedRole(level)}
                >
                  <FontAwesome5 name={level.icon} size={20} color={level.color} />
                  <Text style={[styles.roleLabel, { color: level.color }]}>{level.label}</Text>
                </TouchableOpacity>
              ))}
            </View>
          ) : (
            <View style={styles.pinSection}>
              <FontAwesome5 name={selectedRole.icon} size={30} color={selectedRole.color} style={{ marginBottom: 15 }} />
              <Text style={{ color: selectedRole.color, fontWeight: 'bold', marginBottom: 10 }}>{selectedRole.label}</Text>
              <TextInput
                style={[styles.input, { color: colors.text, borderColor: selectedRole.color }]}
                placeholder="PIN"
                placeholderTextColor={colors.textMuted}
                keyboardType="numeric"
                maxLength={4}
                secureTextEntry
                value={pinInput}
                onChangeText={setPinInput}
                autoFocus
                onSubmitEditing={handleVerify}
              />
              <View style={styles.actions}>
                <TouchableOpacity style={styles.cancelBtn} onPress={() => setSelectedRole(null)}>
                  <Text style={{ color: colors.textMuted }}>Retour</Text>
                </TouchableOpacity>
                <TouchableOpacity style={[styles.verifyBtn, { backgroundColor: selectedRole.color }]} onPress={handleVerify}>
                  <Text style={{ color: '#000', fontWeight: 'bold' }}>Vérifier</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}

          <TouchableOpacity style={styles.closeBtn} onPress={onClose}>
            <Text style={{ color: colors.textMuted }}>Fermer</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.8)', justifyContent: 'center', alignItems: 'center', padding: 20 },
  modal: { width: '100%', maxWidth: 400, padding: 25, borderRadius: 20, borderWidth: 1, alignItems: 'center' },
  title: { fontSize: 22, fontWeight: 'bold', marginBottom: 5 },
  subtitle: { fontSize: 13, marginBottom: 25 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 10 },
  roleCard: { width: '45%', padding: 15, borderRadius: 12, borderWidth: 1, alignItems: 'center', backgroundColor: 'rgba(255,255,255,0.03)' },
  roleLabel: { fontSize: 11, fontWeight: 'bold', marginTop: 8 },
  pinSection: { width: '100%', alignItems: 'center' },
  input: { width: '100%', height: 50, borderWidth: 1, borderRadius: 10, textAlign: 'center', fontSize: 24, fontWeight: 'bold', letterSpacing: 10 },
  actions: { flexDirection: 'row', gap: 10, marginTop: 20, width: '100%' },
  cancelBtn: { flex: 1, height: 45, justifyContent: 'center', alignItems: 'center' },
  verifyBtn: { flex: 2, height: 45, borderRadius: 8, justifyContent: 'center', alignItems: 'center' },
  closeBtn: { marginTop: 20, padding: 10 }
});

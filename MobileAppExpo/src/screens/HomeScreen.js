import React from "react";
import {
  SafeAreaView,
  StyleSheet,
  Text,
  View,
  Pressable,
  ScrollView,
  Image,
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";

export default function HomeScreen() {
  const navigation = useNavigation();

  const openTab = (name) => navigation.navigate(name);

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
        {/* Header Title */}
        <View style={styles.header}>
          <Text style={styles.heroTitle}>Mushroom Farming</Text>
          <Text style={styles.heroSub}>
            Smart AI & Environmental Tracking
          </Text>
        </View>

        {/* Hero Visual */}
        <Image
          source={{ uri: "https://images.unsplash.com/photo-1605335198031-6e3e7f4c5689?q=80&w=600&auto=format&fit=crop" }} 
          style={styles.heroImage}
          resizeMode="cover"
        />

        {/* About App */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>About This App</Text>
          <Text style={styles.paragraph}>
            This application helps monitor mushroom growth, detect pests and diseases, and provide predictions for better farming decisions.
          </Text>

          <View style={styles.featureListContainer}>
            <View style={styles.featureRowItem}>
              <MaterialCommunityIcons name="thermometer" size={18} color="#0f172a" style={styles.featureIcon} />
              <Text style={styles.featureText}>Environment Monitoring</Text>
            </View>
            <View style={styles.featureRowItem}>
              <MaterialCommunityIcons name="bug" size={18} color="#0f172a" style={styles.featureIcon} />
              <Text style={styles.featureText}>Pest Detection</Text>
            </View>
            <View style={styles.featureRowItem}>
              <MaterialCommunityIcons name="microscope" size={18} color="#0f172a" style={styles.featureIcon} />
              <Text style={styles.featureText}>Disease Detection</Text>
            </View>
            <View style={styles.featureRowItem}>
              <MaterialCommunityIcons name="chart-line" size={18} color="#0f172a" style={styles.featureIcon} />
              <Text style={styles.featureText}>Growth Prediction</Text>
            </View>
          </View>
        </View>

        {/* Main Modules */}
        <Text style={styles.sectionTitle}>Main Modules</Text>

        <ModuleItem
          title="Environment"
          subtitle="Live readings, optimal ranges, history and recommendations."
          leftIcon={<Ionicons name="thermometer" size={18} color="#0f172a" />}
          onPress={() => openTab("Environmental Monitoring")}
        />

        <ModuleItem
          title="Growth"
          subtitle="Predict stage, harvest window, and expected yield."
          leftIcon={<Ionicons name="stats-chart" size={18} color="#0f172a" />}
          onPress={() => openTab("Growth")}
        />

        <ModuleItem
          title="Pests"
          subtitle="Detect pests from images and reduce damage early."
          leftIcon={<Ionicons name="bug" size={18} color="#0f172a" />}
          onPress={() => openTab("Pests")}
        />

        <ModuleItem
          title="Disease"
          subtitle="Identify diseases from mushroom images and show guidance."
          leftIcon={<Ionicons name="medkit" size={18} color="#0f172a" />}
          onPress={() => openTab("Disease")}
        />

        <ModuleItem
          title="Type"
          subtitle="Classify mushroom type using image recognition."
          leftIcon={<MaterialCommunityIcons name="mushroom" size={18} color="#0f172a" />}
          onPress={() => openTab("Type")}
        />

      </ScrollView>
    </SafeAreaView>
  );
}

function ModuleItem({ title, subtitle, leftIcon, onPress }) {
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.moduleCard, pressed && styles.pressedCard]}>
      <View style={styles.moduleLeft}>
        <View style={styles.iconBox}>{leftIcon}</View>
        <View style={{ flex: 1 }}>
          <Text style={styles.moduleTitle}>{title}</Text>
          <Text style={styles.moduleSub}>{subtitle}</Text>
        </View>
      </View>

      <Ionicons name="chevron-forward" size={18} color="#64748b" />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: "#f8fafc" },
  container: { paddingHorizontal: 16, paddingTop: 10, paddingBottom: 16 },

  header: {
    marginBottom: 4,
  },
  heroTitle: { fontSize: 24, fontWeight: "900", color: "#0f172a", marginBottom: 4 },
  heroSub: { fontSize: 13, color: "#64748b", fontWeight: "700" },

  heroImage: {
    width: "100%",
    height: 160,
    borderRadius: 14,
    marginBottom: 6,
    borderWidth: 1,
    borderColor: "#e5e7eb",
  },

  card: {
    marginTop: 0,
    backgroundColor: "#ffffff",
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#e5e7eb",
    padding: 14,
    marginBottom: 12,
  },
  cardTitle: { fontSize: 14, fontWeight: "900", color: "#0f172a", marginBottom: 6 },
  paragraph: { fontSize: 12, color: "#475569", lineHeight: 20 },

  featureListContainer: { marginTop: 10, gap: 8 },
  featureRowItem: {
    flexDirection: "row",
    alignItems: "center"
  },
  featureIcon: {
    marginRight: 10,
    width: 20,
    textAlign: "center"
  },
  featureText: {
    fontSize: 12,
    color: "#0f172a",
    fontWeight: "700"
  },

  sectionTitle: { fontSize: 16, fontWeight: "900", color: "#0f172a", marginBottom: 10 },

  moduleCard: {
    backgroundColor: "#ffffff",
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: "#e5e7eb",
    marginBottom: 10,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
  },
  pressedCard: { opacity: 0.8, transform: [{ scale: 0.98 }] },
  moduleLeft: { flex: 1, flexDirection: "row", gap: 12, alignItems: "center" },

  iconBox: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: "#f1f5f9",
    borderWidth: 1,
    borderColor: "#e2e8f0",
    alignItems: "center",
    justifyContent: "center",
  },
  moduleTitle: { fontSize: 15, fontWeight: "900", color: "#0f172a" },
  moduleSub: { fontSize: 12, color: "#475569", lineHeight: 18, marginTop: 2, paddingRight: 8 },
});

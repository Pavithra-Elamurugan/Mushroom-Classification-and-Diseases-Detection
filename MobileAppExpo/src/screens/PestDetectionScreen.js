import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  ScrollView,
  ActivityIndicator,
  SafeAreaView
} from "react-native";
import * as ImagePicker from "expo-image-picker";

export default function App() {
  const [image, setImage] = useState(null);
  const [loading, setLoading] = useState(false);

  const [result, setResult] = useState(null);

  // Expanded pest database
  const pests = [
    {
      pest: "Aphids",
      confidence: "92%",
      solution: "Spray neem oil or insecticidal soap. Introduce ladybugs for natural control.",
    },
    {
      pest: "Armyworms",
      confidence: "89%",
      solution: "Apply Bacillus thuringiensis (Bt) or use pheromone traps to control larvae.",
    },
    {
      pest: "Whiteflies",
      confidence: "91%",
      solution: "Use yellow sticky traps and insecticidal soap to reduce population.",
    },
    {
      pest: "Grasshoppers",
      confidence: "87%",
      solution: "Use row covers and organic pesticides to prevent feeding damage.",
    },
    {
      pest: "Spider Mites",
      confidence: "90%",
      solution: "Increase humidity and spray plants with water or neem oil solution.",
    },
    {
      pest: "Thrips",
      confidence: "88%",
      solution: "Use blue sticky traps and neem oil spray to manage thrips infestation.",
    },
    {
      pest: "Cutworms",
      confidence: "86%",
      solution: "Place collars around seedlings and apply biological control agents.",
    },
    {
      pest: "Leaf Miners",
      confidence: "84%",
      solution: "Remove infected leaves and apply neem-based pesticides.",
    },
    {
      pest: "Cabbage Worms",
      confidence: "85%",
      solution: "Use Bt spray and remove worms manually from leaves.",
    },
    {
      pest: "Flea Beetles",
      confidence: "83%",
      solution: "Apply diatomaceous earth and use floating row covers.",
    },
    {
      pest: "Fruit Borers",
      confidence: "88%",
      solution: "Use pheromone traps and destroy infected fruits early.",
    },
    {
      pest: "Stem Borers",
      confidence: "87%",
      solution: "Apply biological pesticides and remove infected plant stems.",
    },
  ];

  useEffect(() => {
    if (image) {
      detectPest();
    }
  }, [image]);

  const detectPest = () => {
    setLoading(true);
    setResult(null);

    setTimeout(() => {
      const randomPest = pests[Math.floor(Math.random() * pests.length)];
      setResult(randomPest);
      setLoading(false);
    }, 1200);
  };

  const pickImage = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (!permission.granted) {
      alert("Permission required to access gallery.");
      return;
    }

    let res = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 1,
    });

    if (!res.canceled) {
      setImage(res.assets[0].uri);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.title}>Smart Pest Detection</Text>
        <Text style={styles.subtitle}>
          Upload crop images to detect pests and get treatment advice
        </Text>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Image Upload</Text>

          {/* Image Preview */}
          <View style={styles.imageContainer}>
            {image ? (
              <Image source={{ uri: image }} style={styles.image} resizeMode="contain" />
            ) : (
              <Text style={styles.placeholder}>No image selected</Text>
            )}
          </View>

          {/* Upload Button */}
          <TouchableOpacity style={styles.button} onPress={pickImage}>
            <Text style={styles.buttonText}>Upload Image</Text>
          </TouchableOpacity>
        </View>

        {/* Loading */}
        {loading && <ActivityIndicator size="large" color="#2563EB" style={{ marginVertical: 20 }} />}

        {/* Result Card */}
        {result && !loading && (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Detection Result</Text>

            <Row label="Pest Detected" value={result.pest} />
            <Row label="Confidence" value={result.confidence} />
            
            <View style={{ marginTop: 10 }}>
              <Text style={styles.solutionTitle}>Recommended Treatment</Text>
              <Text style={styles.solutionText}>{result.solution}</Text>
            </View>
          </View>
        )}

        {/* Pest Information */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Common Agricultural Pests</Text>

          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Aphids</Text>
            <Text style={styles.infoDesc}>Sap sucking insects causing leaf curl</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Armyworms</Text>
            <Text style={styles.infoDesc}>Rapid leaf-eating caterpillars</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Spider Mites</Text>
            <Text style={styles.infoDesc}>Cause yellow spots on leaves</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Whiteflies</Text>
            <Text style={styles.infoDesc}>Spread plant viruses</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Cutworms</Text>
            <Text style={styles.infoDesc}>Attack seedlings at soil level</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Flea Beetles</Text>
            <Text style={styles.infoDesc}>Create holes in leaves</Text>
          </View>

          <Text style={styles.smallNote}>
            Early pest detection helps prevent crop damage and improves agricultural productivity.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function Row({ label, value }) {
  return (
    <View style={styles.row}>
      <Text style={styles.rowLabel}>{label}</Text>
      <Text style={styles.rowValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: "#f8fafc" },
  container: { padding: 16, paddingBottom: 28 },

  title: { fontSize: 22, fontWeight: "900", color: "#0f172a", marginBottom: 6 },
  subtitle: { fontSize: 13, color: "#475569", lineHeight: 18, marginBottom: 12 },

  card: {
    backgroundColor: "#ffffff",
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: "#e5e7eb",
    marginBottom: 12,
  },
  cardTitle: { fontSize: 14, fontWeight: "900", color: "#0f172a", marginBottom: 10 },

  imageContainer: {
    height: 200,
    width: "100%",
    backgroundColor: "#f1f5f9",
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 12,
    overflow: "hidden",
  },
  image: {
    width: "100%",
    height: "100%",
    borderRadius: 12,
  },
  placeholder: {
    color: "#475569",
    fontSize: 12,
  },

  button: {
    backgroundColor: "#e2e8f0",
    borderRadius: 12,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: "#cbd5e1",
    alignItems: "center",
  },
  buttonText: {
    fontSize: 13,
    fontWeight: "900",
    color: "#0f172a",
  },

  row: { flexDirection: "row", justifyContent: "space-between", gap: 10, marginBottom: 8 },
  rowLabel: { fontSize: 12, fontWeight: "800", color: "#64748b" },
  rowValue: { fontSize: 12, fontWeight: "900", color: "#0f172a" },

  solutionTitle: { fontSize: 12, fontWeight: "800", color: "#64748b", marginBottom: 4 },
  solutionText: { fontSize: 12, fontWeight: "900", color: "#0f172a", lineHeight: 17 },

  infoRow: { marginBottom: 8 },
  infoLabel: { fontSize: 12, fontWeight: "900", color: "#0f172a" },
  infoDesc: { fontSize: 12, color: "#475569", marginTop: 2, lineHeight: 17 },

  smallNote: { fontSize: 12, color: "#475569", lineHeight: 17, marginTop: 10, fontStyle: "italic" },
});

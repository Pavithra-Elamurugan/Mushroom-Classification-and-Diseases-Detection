import React, { useState } from "react";
import {
  View,
  Text,
  Image,
  ActivityIndicator,
  StyleSheet,
  ScrollView,
  Alert,
  SafeAreaView,
  TouchableOpacity
} from "react-native";

import * as ImagePicker from "expo-image-picker";
import {
  predictMushroomType,
} from "../services/api";

function formatPct(x) {
  if (typeof x !== "number") return "-";
  return `${(x * 100).toFixed(1)}%`;
}

export default function MushroomTypeScreen() {
  const [imageUri, setImageUri] = useState(null);
  const [loadingPredict, setLoadingPredict] = useState(false);

  // Selected Mushroom Type (Oyster, Milky, etc.) - UI Only 
  const [selectedType, setSelectedType] = useState("Oyster");

  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  const mushroomCategories = [
    "Oyster",
    "Milky",
    "Button",
    "Shiitake",
    "Enoki"
  ];

  const pickFromGallery = async () => {
    setError("");
    setResult(null);

    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) {
      Alert.alert("Permission required", "Gallery permission is needed.");
      return;
    }

    const selected = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 1,
    });

    if (!selected.canceled) {
      setImageUri(selected.assets?.[0]?.uri || null);
    }
  };

  const takePhoto = async () => {
    setError("");
    setResult(null);

    const perm = await ImagePicker.requestCameraPermissionsAsync();
    if (!perm.granted) {
      Alert.alert("Permission required", "Camera permission is needed.");
      return;
    }

    const captured = await ImagePicker.launchCameraAsync({
      quality: 1,
    });

    if (!captured.canceled) {
      setImageUri(captured.assets?.[0]?.uri || null);
    }
  };

  const runPrediction = async () => {
    if (!imageUri) {
      setError("Please select an image first.");
      return;
    }

    setLoadingPredict(true);
    setError("");

    try {
      const data = await predictMushroomType(imageUri);
      console.log("API Response:", data);
      setResult(data);
    } catch (e) {
      console.log("API Error:", e);
      setResult(null);
      setError(e?.message || "Prediction failed");
    } finally {
      setLoadingPredict(false);
    }
  };

  const clearAll = () => {
    setImageUri(null);
    setResult(null);
    setError("");
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.title}>Type Classification</Text>
        <Text style={styles.subtitle}>Upload image to predict mushroom type</Text>

        {error ? <Text style={styles.error}>{error}</Text> : null}

        {/* Image Selection */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Image Upload</Text>

          <View style={styles.imageContainer}>
            {imageUri ? (
              <Image source={{ uri: imageUri }} style={styles.image} resizeMode="contain" />
            ) : (
              <Text style={styles.placeholder}>No image selected</Text>
            )}
          </View>

          <View style={styles.row}>
            <TouchableOpacity style={styles.button} onPress={pickFromGallery}>
              <Text style={styles.buttonText}>Gallery</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.button} onPress={takePhoto}>
              <Text style={styles.buttonText}>Capture</Text>
            </TouchableOpacity>
          </View>

          {imageUri && (
             <TouchableOpacity style={[styles.button, { marginTop: 10 }]} onPress={clearAll}>
               <Text style={styles.buttonText}>Clear Image</Text>
             </TouchableOpacity>
          )}
        </View>

        {/* Prediction */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Prediction</Text>

          <TouchableOpacity
            style={[styles.button, !imageUri && styles.btnDisabled]}
            disabled={!imageUri || loadingPredict}
            onPress={runPrediction}
          >
            <Text style={styles.buttonText}>
              {loadingPredict ? "Predicting..." : "Predict Mushroom Type"}
            </Text>
          </TouchableOpacity>

          {loadingPredict && (
            <ActivityIndicator size="large" color="#2563EB" style={{ marginTop: 12 }} />
          )}
        </View>

        {result && !loadingPredict && (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Result</Text>

            <View style={styles.resRow}>
              <Text style={styles.resLabel}>Prediction:</Text>
            </View>
            <Text style={styles.resMain}>{result.label || "No result"}</Text>
             
            <View style={[styles.resRow, { marginTop: 10 }]}>
              <Text style={styles.resLabel}>Confidence Score:</Text>
              <Text style={styles.resValue}>{formatPct(result.confidence)}</Text>
            </View>

            {result.label === "Low confidence result" && (
              <Text style={styles.warningText}>We are not fully confident in this prediction. Please try a clearer image.</Text>
            )}

            {result.top_k?.length > 0 && result.label !== "Low confidence result" && (
              <View style={{ marginTop: 12 }}>
                <Text style={styles.topPredicTitle}>Other Possibilities</Text>
                {result.top_k.map((item, idx) => (
                  <View key={idx} style={styles.resRow}>
                    <Text style={styles.resLabel}>{idx + 1}. {item.label}</Text>
                    <Text style={styles.resValue}>{formatPct(item.confidence)}</Text>
                  </View>
                ))}
              </View>
            )}
          </View>
        )}

        {/* Categories / Selectable Mushroom Type UI */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Known Categories</Text>
          <View style={styles.categoriesRow}>
            {mushroomCategories.map((type) => {
              const isSelected = selectedType === type;
              return (
                <TouchableOpacity
                  key={type}
                  style={[styles.categoryBtn, isSelected && styles.categoryBtnActive]}
                  onPress={() => setSelectedType(type)}
                >
                  <Text style={[styles.categoryBtnText, isSelected && styles.categoryBtnTextActive]}>
                    {type}
                  </Text>
                </TouchableOpacity>
              )
            })}
          </View>
          <Text style={styles.hintText}>*This defines the context the model uses for identification bounds.</Text>
        </View>

      </ScrollView>
    </SafeAreaView>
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
    borderWidth: 1,
    borderColor: "#e5e7eb",
    padding: 14,
    marginBottom: 12,
  },
  cardTitle: { fontSize: 14, fontWeight: "900", color: "#0f172a", marginBottom: 10 },

  button: {
    flex: 1,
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
  btnDisabled: { opacity: 0.5 },

  row: { flexDirection: "row", gap: 10 },

  categoriesRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
    marginBottom: 8
  },
  categoryBtn: {
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 8,
    backgroundColor: "#f1f5f9",
    borderWidth: 1,
    borderColor: "#cbd5e1",
  },
  categoryBtnActive: {
    backgroundColor: "#e0f2fe",
    borderColor: "#38bdf8",
  },
  categoryBtnText: {
    fontSize: 12,
    fontWeight: "800",
    color: "#475569",
  },
  categoryBtnTextActive: {
    color: "#0369a1",
  },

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

  resRow: { flexDirection: "row", justifyContent: "space-between", gap: 10, alignItems: "center" },
  resLabel: { fontSize: 12, fontWeight: "800", color: "#64748b" },
  resValue: { fontSize: 12, fontWeight: "900", color: "#0f172a" },
  resMain: { fontSize: 24, fontWeight: "900", color: "#0f172a", marginTop: 4 },
  warningText: { fontSize: 12, color: "#d97706", marginTop: 8, fontStyle: "italic", fontWeight: "600" },
  topPredicTitle: { fontSize: 12, fontWeight: "800", color: "#64748b", marginBottom: 10 },

  hintText: { fontSize: 12, color: "#475569", lineHeight: 17 },
  error: { color: "#ef4444", fontWeight: "700", marginBottom: 12, fontSize: 13, textAlign: "center" },
});

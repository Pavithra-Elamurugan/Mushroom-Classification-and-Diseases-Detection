import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  Image,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  Alert,
  TouchableOpacity,
  SafeAreaView
} from "react-native";
import * as ImagePicker from "expo-image-picker";

import { pingBackend } from "../services/api";
import { predictDiseaseFromImage } from "../services/diseaseApi";

const diseaseDatabase = {
  "Bacterial Blotch": {
    symptoms: "Yellow or brown spots on the cap. Wet, slimy texture.",
    action: "Lower humidity, improve ventilation, and apply a mild bleach solution if severe."
  },
  "Trichoderma (Green Mold)": {
    symptoms: "Green patches on substrate or casing. Rapid spreading.",
    action: "Remove infected blocks immediately. Increase air circulation and ensure strict hygiene."
  },
  "Cobweb Mold": {
    symptoms: "Fluffy white to gray mycelium covering the casing layer and mushrooms.",
    action: "Lower humidity, increase fresh air, and treat with salt or baking soda solution."
  },
  "Dry Bubble Disease": {
    symptoms: "Deformed, brain-like mushrooms with dry, brownish spots.",
    action: "Remove infected mushrooms and maintain strict sanitation."
  },
  "Healthy": {
    symptoms: "No visible signs of decay, discoloration, or irregular spots.",
    action: "Continue maintaining current optimal conditions and regular monitoring."
  }
};

const DiseaseDetectionScreen = () => {
  const [imageUri, setImageUri] = useState(null);
  const [prediction, setPrediction] = useState(null);
  const [loading, setLoading] = useState(false);
  const [backendStatus, setBackendStatus] = useState("Checking...");

  useEffect(() => {
    checkBackend();
  }, []);

  const checkBackend = async () => {
    const res = await pingBackend();
    setBackendStatus(res ? "Online" : "Offline");
  };

  const pickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== "granted") {
      Alert.alert("Permission needed", "Gallery permission is required.");
      return;
    }

    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        quality: 1,
      });

      if (!result.canceled && result.assets.length > 0) {
        setImageUri(result.assets[0].uri);
        setPrediction(null);
      }
    } catch {
      Alert.alert("Error", "Failed to open gallery");
    }
  };

  const takePhoto = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();

    if (status !== "granted") {
      Alert.alert("Camera permission required");
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 1,
    });

    if (!result.canceled && result.assets.length > 0) {
      setImageUri(result.assets[0].uri);
      setPrediction(null);
    }
  };

  const handlePredict = async () => {
    if (!imageUri) {
      Alert.alert("Please upload an image first");
      return;
    }

    try {
      setLoading(true);
      const data = await predictDiseaseFromImage(imageUri);
      setPrediction(data);
    } catch {
      Alert.alert("Prediction failed. Check backend.");
    } finally {
      setLoading(false);
    }
  };

  const handleClear = () => {
    setImageUri(null);
    setPrediction(null);
  };

  const statusColor = backendStatus === "Online" ? styles.online : styles.offline;

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.title}>Disease Detection</Text>
        <Text style={styles.subtitle}>
          Upload or capture an image to identify mushroom diseases
        </Text>

        <View style={styles.card}>
          <View style={styles.rowBetween}>
            <Text style={styles.cardTitle}>Backend Status</Text>
            <TouchableOpacity style={styles.smallBtn} onPress={checkBackend}>
              <Text style={styles.smallBtnText}>Recheck</Text>
            </TouchableOpacity>
          </View>
          <Text style={[styles.statusItem, statusColor]}>
            {backendStatus === "Online" ? "Connected" : "Not Connected"}
          </Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Image Upload</Text>

          {/* Image Preview */}
          <View style={styles.imageContainer}>
            {imageUri ? (
              <Image source={{ uri: imageUri }} style={styles.image} resizeMode="contain" />
            ) : (
              <Text style={styles.placeholder}>No image selected</Text>
            )}
          </View>

          <View style={styles.buttonRow}>
            <TouchableOpacity style={styles.button} onPress={pickImage}>
              <Text style={styles.buttonText}>Gallery</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.button} onPress={takePhoto}>
              <Text style={styles.buttonText}>Capture</Text>
            </TouchableOpacity>
          </View>

          {imageUri && (
            <TouchableOpacity style={[styles.button, { marginTop: 10 }]} onPress={handleClear}>
              <Text style={styles.buttonText}>Clear Image</Text>
            </TouchableOpacity>
          )}
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Detection</Text>

          <TouchableOpacity style={styles.button} onPress={handlePredict}>
            <Text style={styles.buttonText}>Predict Disease</Text>
          </TouchableOpacity>

          {loading && <ActivityIndicator size="large" color="#2563EB" style={{ marginTop: 20 }} />}
        </View>

        {prediction && !loading && (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Prediction Result</Text>

            <View style={styles.row}>
              <Text style={styles.rowLabel}>Disease</Text>
              <Text style={styles.rowValue}>{prediction.label}</Text>
            </View>
            <View style={styles.row}>
              <Text style={styles.rowLabel}>Confidence</Text>
              <Text style={styles.rowValue}>{(prediction.confidence * 100).toFixed(2)}%</Text>
            </View>

            <View style={{ marginTop: 12 }}>
              <Text style={styles.solutionTitle}>Symptoms</Text>
              <Text style={styles.solutionText}>
                {diseaseDatabase[prediction.label]?.symptoms || "Abnormal texture, spots, or discoloration on the mushroom body or substrate."}
              </Text>
            </View>
            
            <View style={{ marginTop: 12 }}>
              <Text style={styles.solutionTitle}>Recommended Action</Text>
              <Text style={styles.solutionText}>
                {diseaseDatabase[prediction.label]?.action || "Ensure proper ventilation, regulate temperature, and remove infected mushrooms to prevent further spread."}
              </Text>
            </View>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

export default DiseaseDetectionScreen;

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

  rowBetween: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },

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

  buttonRow: { flexDirection: "row", gap: 10 },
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

  smallBtn: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#cbd5e1",
    backgroundColor: "#e2e8f0",
  },
  smallBtnText: {
    color: "#0f172a",
    fontWeight: "900",
    fontSize: 12,
  },

  statusItem: { fontSize: 13, fontWeight: "900", marginTop: 4 },
  online: { color: "#16A34A" },
  offline: { color: "#DC2626" },

  row: { flexDirection: "row", justifyContent: "space-between", gap: 10, marginBottom: 8 },
  rowLabel: { fontSize: 12, fontWeight: "800", color: "#64748b" },
  rowValue: { fontSize: 12, fontWeight: "900", color: "#0f172a" },

  solutionTitle: { fontSize: 12, fontWeight: "800", color: "#64748b", marginBottom: 4 },
  solutionText: { fontSize: 12, fontWeight: "900", color: "#0f172a", lineHeight: 17 },
});
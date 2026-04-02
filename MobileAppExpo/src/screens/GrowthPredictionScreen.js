import React, { useState, useEffect, useMemo } from "react";
import { SafeAreaView, StyleSheet, Text, View, ScrollView, TextInput, ActivityIndicator } from "react-native";
import { Picker } from '@react-native-picker/picker';
import { buildUrl } from '../services/api';

export default function GrowthPredictionScreen() {
  const [batchId, setBatchId] = useState("");
  const [mushroomType, setMushroomType] = useState("Oyster Mushroom");
  const [startedOn, setStartedOn] = useState("");
  const [dayCount, setDayCount] = useState("");
  
  const [prediction, setPrediction] = useState(null);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState(null);

  const fetchPrediction = async () => {
    if (!dayCount || !mushroomType) {
      setPrediction(null);
      setErrorMsg(null);
      return;
    }
  
    setLoading(true);
    setErrorMsg(null);
    try {
      const res = await fetch(buildUrl("/api/predict-growth"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          batchId: batchId || "Unknown",
          mushroomType,
          startedOn: startedOn || new Date().toISOString().split('T')[0],
          dayCount: Number(dayCount),
        }),
      });
      if (!res.ok) throw new Error("Failed");
      const data = await res.json();
      console.log("API RESPONSE:", data);
      setPrediction(data);
    } catch (err) {
      console.log("API ERROR:", err);
      setErrorMsg("Unable to fetch prediction");
      setPrediction(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPrediction();
  }, [batchId, mushroomType, startedOn, dayCount]);

  const stages = useMemo(() => {
    return [
      { name: "Spawn Run", pct: prediction?.stageTimeline?.spawnRun || 0 },
      { name: "Pinning", pct: prediction?.stageTimeline?.pinning || 0 },
      { name: "Fruiting", pct: prediction?.stageTimeline?.fruiting || 0 },
      { name: "Harvest", pct: prediction?.stageTimeline?.harvest || 0 }
    ].map(s => ({
      ...s,
      note: s.pct === 1 ? "Completed" : s.pct > 0 ? "In progress" : "Upcoming"
    }));
  }, [prediction]);

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.title}>Growth Prediction</Text>
        <Text style={styles.subtitle}>
          Enter details to see live growth predictions processed via backend.
        </Text>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Current Batch</Text>

          <View style={styles.inputRow}>
            <Text style={styles.inputLabel}>Batch ID</Text>
            <TextInput style={styles.textInput} value={batchId} onChangeText={setBatchId} placeholder="E.g. BATCH-014" />
          </View>
          <View style={styles.inputRow}>
            <Text style={styles.inputLabel}>Mushroom Type</Text>
            <View style={styles.pickerContainer}>
              <Picker
                selectedValue={mushroomType}
                onValueChange={(itemValue) => setMushroomType(itemValue)}
                style={styles.picker}
              >
                <Picker.Item label="Oyster Mushroom" value="Oyster Mushroom" />
                <Picker.Item label="Milky Mushroom" value="Milky Mushroom" />
                <Picker.Item label="Button Mushroom" value="Button Mushroom" />
                <Picker.Item label="Shiitake Mushroom" value="Shiitake Mushroom" />
                <Picker.Item label="Enoki Mushroom" value="Enoki Mushroom" />
              </Picker>
            </View>
          </View>
          <View style={styles.inputRow}>
            <Text style={styles.inputLabel}>Started On</Text>
            <TextInput style={styles.textInput} value={startedOn} onChangeText={setStartedOn} placeholder="YYYY-MM-DD" />
          </View>
          <View style={styles.inputRow}>
            <Text style={styles.inputLabel}>Day Count</Text>
            <TextInput style={styles.textInput} value={dayCount} onChangeText={setDayCount} keyboardType="numeric" placeholder="e.g. 6" />
          </View>

          {prediction && (
            <Row label="Current Stage" value={prediction.currentStage} />
          )}
        </View>

        {loading && <ActivityIndicator size="large" color="#2563EB" style={{ marginVertical: 20 }} />}

        {errorMsg && !loading && (
          <Text style={styles.errorText}>{errorMsg}</Text>
        )}

        {(!prediction && !loading) && (
          <Text style={styles.infoText}>Enter details to see prediction</Text>
        )}

        {prediction && !loading && (
          <>
            <View style={styles.card}>
              <Text style={styles.cardTitle}>Predictions</Text>

              <Row label="Harvest Window" value={prediction?.predictedHarvestWindow || "-"} />
              <Row label="Expected Yield" value={`${prediction?.expectedYieldKg || 0} kg`} />
              <Row label="Confidence" value={`${Math.round((prediction?.confidence || 0) * 100)}%`} />

              <Text style={styles.smallNote}>
                Confidence is derived from our validation metrics for the current phase.
              </Text>
            </View>

            <View style={styles.card}>
              <Text style={styles.cardTitle}>Stage Timeline</Text>

              {stages.map((s) => (
                <View key={s.name} style={styles.stageRow}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.stageName}>{s.name}</Text>
                    <Text style={styles.stageNote}>{s.note}</Text>
                  </View>

                  <View style={styles.barOuter}>
                    <View style={[styles.barInner, { width: `${Math.round(s.pct * 100)}%` }]} />
                  </View>

                  <Text style={styles.stagePct}>{Math.round(s.pct * 100)}%</Text>
                </View>
              ))}
            </View>

            <View style={styles.tipCard}>
              <Text style={styles.tipTitle}>Recommended Actions</Text>
              <Text style={styles.tipText}>
                Maintain humidity around 85–92%, keep temperature stable, and avoid direct airflow on fruiting bodies.
              </Text>
            </View>
          </>
        )}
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

  inputRow: { marginBottom: 10 },
  inputLabel: { fontSize: 12, fontWeight: "800", color: "#64748b", marginBottom: 4 },
  textInput: {
    borderWidth: 1,
    borderColor: "#cbd5e1",
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: 14,
    color: "#0f172a"
  },
  pickerContainer: {
    borderWidth: 1,
    borderColor: "#cbd5e1",
    borderRadius: 8,
    overflow: "hidden",
  },
  picker: {
    height: 40,
    width: "100%",
    color: "#0f172a",
  },

  row: { flexDirection: "row", justifyContent: "space-between", gap: 10, marginBottom: 8, marginTop: 4 },
  rowLabel: { fontSize: 12, fontWeight: "800", color: "#64748b" },
  rowValue: { fontSize: 12, fontWeight: "900", color: "#0f172a" },

  stageRow: { flexDirection: "row", alignItems: "center", gap: 10, marginBottom: 12 },
  stageName: { fontSize: 12, fontWeight: "900", color: "#0f172a" },
  stageNote: { fontSize: 12, color: "#475569", marginTop: 2 },

  barOuter: {
    width: 120,
    height: 10,
    borderRadius: 999,
    backgroundColor: "#e2e8f0",
    borderWidth: 1,
    borderColor: "#cbd5e1",
    overflow: "hidden",
  },
  barInner: { height: "100%", backgroundColor: "#22c55e" },
  stagePct: { width: 40, textAlign: "right", fontSize: 12, fontWeight: "900", color: "#0f172a" },

  smallNote: { fontSize: 12, color: "#475569", lineHeight: 17, marginTop: 10 },

  tipCard: {
    backgroundColor: "#f0fdf4",
    borderColor: "#86efac",
    borderWidth: 1,
    borderRadius: 14,
    padding: 14,
    marginTop: 4,
  },
  tipTitle: { fontSize: 13, fontWeight: "900", color: "#14532d", marginBottom: 4 },
  tipText: { fontSize: 12, color: "#14532d", lineHeight: 17 },

  errorText: {
    color: "#ef4444",
    textAlign: "center",
    fontWeight: "700",
    marginVertical: 10,
    fontSize: 14
  },
  infoText: {
    color: "#64748b",
    textAlign: "center",
    fontWeight: "700",
    marginVertical: 10,
    fontSize: 14
  }
});

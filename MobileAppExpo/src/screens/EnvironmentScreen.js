import React, { useEffect, useMemo, useRef, useState } from 'react';


import {
  SafeAreaView,
  StyleSheet,
  Text,
  View,
  Pressable,
  Modal,
  FlatList,
  ActivityIndicator,
  ScrollView,
  TextInput,
} from 'react-native';

import { Picker } from '@react-native-picker/picker';

import Svg, {
  Path,
  Line,
  Text as SvgText,
  Defs,
  LinearGradient,
  Stop,
} from 'react-native-svg';

import {
  fetchEnvironmentStatus,
  fetchEnvironmentOptions,
  fetchEnvironmentProfile,
  fetchEnvironmentHealth,
} from '../services/environmentApi';

const MUSHROOM_RANGES = {
  "Milky Mushroom": { tempMin: 25, tempMax: 30, rhMin: 80, rhMax: 90, co2Min: 500, co2Max: 5000 },
  "Oyster Mushroom": { tempMin: 20, tempMax: 28, rhMin: 85, rhMax: 95, co2Min: 600, co2Max: 2000 },
  "Button Mushroom": { tempMin: 14, tempMax: 18, rhMin: 85, rhMax: 90, co2Min: 800, co2Max: 1500 },
  "Shiitake Mushroom": { tempMin: 18, tempMax: 24, rhMin: 80, rhMax: 90, co2Min: 500, co2Max: 1000 },
  "Enoki Mushroom": { tempMin: 10, tempMax: 16, rhMin: 90, rhMax: 95, co2Min: 1000, co2Max: 2000 }
};

const C = {
  // App surfaces
  bg: '#F3F6FB',
  surface: '#FFFFFF',
  surface2: '#F6F8FC',
  border: 'rgba(15, 23, 42, 0.12)',

  // Text
  text: '#0F172A',
  muted: 'rgba(15, 23, 42, 0.62)',
  faint: 'rgba(15, 23, 42, 0.42)',

  // Accents
  primary: '#2563EB',

  // Status colors
  ok: '#16A34A',
  bad: '#E11D48',
  warn: '#D97706',

  // Chart helpers
  chartAxis: 'rgba(15, 23, 42, 0.20)',
  chartTick: 'rgba(15, 23, 42, 0.55)',
};


function ymdLocal(d = new Date()) {
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

function pickDefaultDate(dates) {
  const today = ymdLocal(new Date());
  if (Array.isArray(dates) && dates.includes(today)) return today;
  if (Array.isArray(dates) && dates.length > 0) return dates[0];
  return null;
}

function Chip({ tone = 'muted', text }) {
  const color =
    tone === 'ok' ? C.ok : tone === 'bad' ? C.bad : tone === 'warn' ? C.warn : C.muted;

  // light filled background (works great on white UI)
  const bg =
    tone === 'ok'
      ? 'rgba(22, 163, 74, 0.12)'
      : tone === 'bad'
      ? 'rgba(225, 29, 72, 0.12)'
      : tone === 'warn'
      ? 'rgba(217, 119, 6, 0.12)'
      : 'rgba(15, 23, 42, 0.06)';

  return (
    <View style={[styles.chip, { borderColor: color, backgroundColor: bg }]}>
      <Text style={[styles.chipText, { color }]}>{text}</Text>
    </View>
  );
}



function Card({ title, right, children }) {
  return (
    <View style={styles.card}>
      {(title || right) && (
        <View style={styles.cardHead}>
          <Text style={styles.cardTitle}>{title}</Text>
          {right ? <View>{right}</View> : null}
        </View>
      )}
      {children}
    </View>
  );
}

function StatTile({ label, value, unit, status, subtitle }) {
  const tone = status === 'within' ? 'ok' : status === 'out' ? 'bad' : 'muted';
  const chipText = status === 'within' ? 'Within' : status === 'out' ? 'Out' : '—';

  return (
    <View style={styles.tile}>
      <View style={styles.tileTopRow}>
        <Text style={styles.tileLabel}>{label}</Text>
        <Chip tone={tone} text={chipText} />
      </View>

      <Text style={styles.tileValue}>
        {value}
        <Text style={styles.tileUnit}> {unit}</Text>
      </Text>

      {!!subtitle && <Text style={styles.tileSub}>{subtitle}</Text>}
    </View>
  );
}

function AlertRow({ title, message, rightText, severity = 'bad' }) {
  const isWarn = severity === 'warn';
  const tintBg = isWarn ? 'rgba(217, 119, 6, 0.10)' : 'rgba(225, 29, 72, 0.10)';
  const tintBorder = isWarn ? 'rgba(217, 119, 6, 0.22)' : 'rgba(225, 29, 72, 0.22)';
  const dotColor = isWarn ? C.warn : C.bad;


  return (
    <View style={[styles.alertBanner, { backgroundColor: tintBg, borderColor: tintBorder }]}>
      <View style={[styles.alertDot, { backgroundColor: dotColor }]} />
      <View style={{ flex: 1 }}>
        <Text style={styles.alertTitle}>{title}</Text>
        <Text style={styles.alertMsg}>

          {message}
        </Text>
      </View>
      {!!rightText && <Text style={[styles.alertRight, { color: dotColor }]}>{rightText}</Text>}
    </View>
  );
}


function SelectModal({ visible, title, items, onClose, onPick }) {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.modalBackdrop}>
        <View style={styles.modalCard}>
          <Text style={styles.modalTitle}>{title}</Text>

          <FlatList
            data={items}
            keyExtractor={(item) => item.key}
            ListEmptyComponent={<Text style={styles.modalEmpty}>No dates available.</Text>}
            renderItem={({ item }) => (
              <Pressable style={styles.modalItem} onPress={() => onPick(item)}>
                <Text style={styles.modalItemText}>{item.label}</Text>
              </Pressable>
            )}
          />

          <Pressable style={styles.modalCloseBtn} onPress={onClose}>
            <Text style={styles.modalCloseText}>Close</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

function SimpleLineChart({
  points,
  field,
  yMin,
  yMax,
  height = 150,
  yTicks = null,
}) {
  const [width, setWidth] = useState(0);

  const paddingLeft = 44;
  const paddingRight = 10;
  const paddingTop = 10;
  const paddingBottom = 24;

  const n = points?.length || 0;

  const computedYTicks = useMemo(() => {
    if (Array.isArray(yTicks) && yTicks.length > 0) return yTicks;

    const t0 = yMin;
    const t1 = yMin + (yMax - yMin) * 0.33;
    const t2 = yMin + (yMax - yMin) * 0.66;
    const t3 = yMax;
    return [t0, t1, t2, t3].map((v) => Number(v.toFixed(0)));
  }, [yTicks, yMin, yMax]);

  const xTickIndices = useMemo(() => {
    if (!n) return [];
    if (n === 1) return [0];
    const q1 = Math.round((n - 1) * 0.25);
    const q2 = Math.round((n - 1) * 0.5);
    const q3 = Math.round((n - 1) * 0.75);
    return Array.from(new Set([0, q1, q2, q3, n - 1]));
  }, [n]);

  const fmtTime = (iso) => {
    if (!iso) return '';
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return '';
    const hh = String(d.getHours()).padStart(2, '0');
    const mm = String(d.getMinutes()).padStart(2, '0');
    return `${hh}:${mm}`;
  };

  const { linePath, areaPaths, plotW, plotH } = useMemo(() => {
    if (!width) {
      return { linePath: '', areaPaths: [], plotW: 0, plotH: 0 };
    }

    const w = width;
    const h = height;

    const pw = Math.max(10, w - paddingLeft - paddingRight);
    const ph = Math.max(10, h - paddingTop - paddingBottom);
    const bY = paddingTop + ph;

    // Important: even if points < 2, still return plotW/plotH so axes show
    if (!points || points.length < 2) {
      return { linePath: '', areaPaths: [], plotW: pw, plotH: ph, baseY: bY };
    }

    const scaleX = (i) => paddingLeft + (i / (points.length - 1)) * pw;

    const scaleY = (v) => {
      const clamped = Math.max(yMin, Math.min(yMax, v));
      const t = (clamped - yMin) / (yMax - yMin);
      return paddingTop + (1 - t) * ph;
    };

    let lp = '';
    let started = false;

    const segments = [];
    let current = [];

    for (let i = 0; i < points.length; i++) {
      const p = points[i];
      const v = p?.[field];
      const x = scaleX(i);

      if (v === null || v === undefined) {
        if (current.length >= 2) segments.push(current);
        current = [];
        started = false;
        continue;
      }

      const y = scaleY(Number(v));

      if (!started) {
        lp += `M ${x.toFixed(2)} ${y.toFixed(2)} `;
        started = true;
      } else {
        lp += `L ${x.toFixed(2)} ${y.toFixed(2)} `;
      }

      current.push({ x, y });
    }

    if (current.length >= 2) segments.push(current);

    const ap = segments.map((seg) => {
      const first = seg[0];
      const last = seg[seg.length - 1];

      let d = `M ${first.x.toFixed(2)} ${first.y.toFixed(2)} `;
      for (let i = 1; i < seg.length; i++) {
        d += `L ${seg[i].x.toFixed(2)} ${seg[i].y.toFixed(2)} `;
      }

      d += `L ${last.x.toFixed(2)} ${bY.toFixed(2)} `;
      d += `L ${first.x.toFixed(2)} ${bY.toFixed(2)} Z`;
      return d;
    });

    return { linePath: lp.trim(), areaPaths: ap, plotW: pw, plotH: ph, baseY: bY };
  }, [
    width,
    height,
    points,
    field,
    yMin,
    yMax,
    paddingLeft,
    paddingRight,
    paddingTop,
    paddingBottom,
  ]);

  const gradientId = `areaGrad_${field}`;

  return (
    <View onLayout={(e) => setWidth(e.nativeEvent.layout.width)} style={{ width: '100%', height }}>
      {width > 0 ? (
        <Svg width={width} height={height}>
          <Defs>
            <LinearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0%" stopColor={C.primary} stopOpacity="0.28" />
              <Stop offset="60%" stopColor={C.primary} stopOpacity="0.12" />
              <Stop offset="100%" stopColor={C.primary} stopOpacity="0.00" />
            </LinearGradient>
          </Defs>

          <Line
            x1={paddingLeft}
            y1={paddingTop}
            x2={paddingLeft}
            y2={paddingTop + plotH}
            stroke={C.chartAxis}
            strokeWidth="1"
          />
          <Line
            x1={paddingLeft}
            y1={paddingTop + plotH}
            x2={paddingLeft + plotW}
            y2={paddingTop + plotH}
            stroke={C.chartAxis}
            strokeWidth="1"
          />


          {/* Y ticks */}
          {computedYTicks.map((tickVal, idx) => {
            const t = (tickVal - yMin) / (yMax - yMin);
            const y = paddingTop + (1 - t) * plotH;

            return (
              <React.Fragment key={`y-${idx}`}>
                <Line
                  x1={paddingLeft - 4}
                  y1={y}
                  x2={paddingLeft}
                  y2={y}
                  stroke={C.chartAxis}
                  strokeWidth="1"
                />
                <SvgText
                  x={paddingLeft - 8}
                  y={y + 3}
                  fontSize="10"
                  fill={C.chartTick}
                  textAnchor="end"
                >
                  {Number(tickVal).toFixed(0)}
                </SvgText>
              </React.Fragment>
            );
          })}

          {/* X ticks */}
          {xTickIndices.map((i) => {
            const denom = Math.max(1, n - 1);
            const x = paddingLeft + (i / denom) * plotW;
            const label = fmtTime(points?.[i]?.ts);

            return (
              <React.Fragment key={`x-${i}`}>
                <Line
                  x1={x}
                  y1={paddingTop + plotH}
                  x2={x}
                  y2={paddingTop + plotH + 4}
                  stroke={C.chartAxis}
                  strokeWidth="1"
                />
                <SvgText
                  x={x}
                  y={paddingTop + plotH + 16}
                  fontSize="10"
                  fill={C.chartTick}
                  textAnchor="middle"
                >
                  {label}
                </SvgText>
              </React.Fragment>
            );
          })}

          {/* Gradient fill */}
          {areaPaths.map((d, idx) => (
            <Path key={`area-${idx}`} d={d} fill={`url(#${gradientId})`} stroke="none" />
          ))}

          {/* Line */}
          {linePath ? (
            <Path d={linePath} stroke={C.primary} strokeWidth="2.5" fill="none" />
          ) : null}
        </Svg>
      ) : null}
    </View>
  );
}


export default function EnvironmentScreen() {
  const [loading, setLoading] = useState(true);

  const prevAlertActiveRef = useRef({ temperature: false, humidity: false });
  const [alerts, setAlerts] = useState([]);

  const [health, setHealth] = useState(null);
  const [healthError, setHealthError] = useState(false);

  const [reading, setReading] = useState(null);
  const [temperature, setTemperature] = useState('');
  const [humidity, setHumidity] = useState('');
  const [co2, setCo2] = useState('');
  const [options, setOptions] = useState({ mushrooms: [], stages: [] });

  const [profile, setProfile] = useState({ mushroom_type: null, stage: null });

  const range = useMemo(() => {
    return profile.mushroom_type ? MUSHROOM_RANGES[profile.mushroom_type] || null : null;
  }, [profile.mushroom_type]);

  const [showStageModal, setShowStageModal] = useState(false);

  const timerRef = useRef(null);
  const historyTimerRef = useRef(null);

  const [profileUpdating, setProfileUpdating] = useState(false);

  const [selectedDate, setSelectedDate] = useState(null);
  const [graphMode, setGraphMode] = useState('date');

  const [graphData, setGraphData] = useState([]);

  useEffect(() => {
    const tNum = Number(temperature);
    const hNum = Number(humidity);
    const cNum = Number(co2);

    if (
      temperature !== '' && !Number.isNaN(tNum) &&
      humidity !== '' && !Number.isNaN(hNum) &&
      co2 !== '' && !Number.isNaN(cNum)
    ) {
      setGraphData((prev) => {
        const newData = [
          ...prev,
          {
            ts: new Date().toISOString(),
            temperature: tNum,
            humidity: hNum,
            co2: cNum,
          },
        ];
        return newData.slice(-30);
      });
    }
  }, [temperature, humidity, co2]);

  const stageItems = useMemo(
    () => (options.stages || []).map((s) => ({ key: s.key, label: s.label })),
    [options.stages]
  );

  const mushroomItems = useMemo(
    () => [
      { key: 'Milky Mushroom', label: 'Milky Mushroom' },
      { key: 'Oyster Mushroom', label: 'Oyster Mushroom' },
      { key: 'Button Mushroom', label: 'Button Mushroom' },
      { key: 'Shiitake Mushroom', label: 'Shiitake Mushroom' },
      { key: 'Enoki Mushroom', label: 'Enoki Mushroom' },
    ],
    []
  );



  const stageLabel = useMemo(() => {
    if (!profile.stage) return null;
    return stageItems.find((s) => s.key === profile.stage)?.label ?? profile.stage;
  }, [profile.stage, stageItems]);

  const co2Value = co2 !== '' ? Number(co2) : null;

  const tempNum = temperature !== '' ? Number(temperature) : null;
  const tempInRange =
    tempNum !== null && range
      ? tempNum >= range.tempMin && tempNum <= range.tempMax
      : null;

  const humNum = humidity !== '' ? Number(humidity) : null;
  const rhInRange =
    humNum !== null && range ? humNum >= range.rhMin && humNum <= range.rhMax : null;

  const co2Min = range?.co2Min;
  const co2Max = range?.co2Max;

  const hasCo2Min = co2Min != null && Number.isFinite(Number(co2Min));
  const hasCo2Max = co2Max != null && Number.isFinite(Number(co2Max));
  const hasAnyCo2 = !!range && (hasCo2Min || hasCo2Max);

  const co2InRange =
    co2Value != null && hasAnyCo2
      ? (hasCo2Min ? Number(co2Value) >= Number(co2Min) : true) &&
        (hasCo2Max ? Number(co2Value) <= Number(co2Max) : true)
      : null;

  const co2RangeLabel = useMemo(() => {
    if (!hasAnyCo2) return null;
    if (hasCo2Min && hasCo2Max) return `${Number(co2Min)}–${Number(co2Max)} ppm`;
    if (hasCo2Max) return `≤ ${Number(co2Max)} ppm`;
    return `≥ ${Number(co2Min)} ppm`;
  }, [hasAnyCo2, hasCo2Min, hasCo2Max, co2Min, co2Max]);

  const headerStatus = useMemo(() => {
    if (!health) return { text: 'Checking...', tone: 'muted' };
    if (!health.online) return { text: 'OFFLINE', tone: 'bad' };
    return { text: 'ONLINE', tone: 'ok' };
  }, [health]);

  const headerSubline = useMemo(() => {
    const parts = [];
    if (health?.seconds_since_last != null) parts.push(`Updated ${health.seconds_since_last}s ago`);
    if (profile.mushroom_type) parts.push(profile.mushroom_type);
    if (stageLabel) parts.push(stageLabel);
    return parts.length ? parts.join(' • ') : '—';
  }, [health?.seconds_since_last, profile.mushroom_type, stageLabel]);


  function deltaText(value, min, max, unit, decimals = 1) {
    if (value == null || min == null || max == null) return null;
    const v = Number(value);
    const mn = Number(min);
    const mx = Number(max);
    if (!Number.isFinite(v) || !Number.isFinite(mn) || !Number.isFinite(mx)) return null;

    if (v < mn) return `Low by ${(mn - v).toFixed(decimals)}${unit}`;
    if (v > mx) return `High by ${(v - mx).toFixed(decimals)}${unit}`;
    return `Within range`;
  }

  async function loadInitial() {
    setLoading(true);
    try {
      const [opt, prof, st] = await Promise.all([
        fetchEnvironmentOptions(),
        fetchEnvironmentProfile(),
        fetchEnvironmentStatus(),
      ]);

      setOptions(opt);

      setReading(st.reading ?? null);
      if (st.reading) {
        setTemperature(st.reading.temperature != null ? String(st.reading.temperature) : '');
        setHumidity(st.reading.humidity != null ? String(st.reading.humidity) : '');
        setCo2(st.reading.co2 != null ? String(st.reading.co2) : (st.reading.co2_estimated != null ? String(st.reading.co2_estimated) : ''));
      }
      setAlerts(st.alerts || []);
      await refreshHealth();

      const nextPrev = { temperature: false, humidity: false };
      for (const a of st.alerts || []) nextPrev[a.param] = !!a.active;
      prevAlertActiveRef.current = nextPrev;

      const nextProfile = {
        mushroom_type: st.profile?.mushroom_type ?? prof.mushroom_type ?? null,
        stage: st.profile?.stage ?? prof.stage ?? null,
      };
      setProfile(nextProfile);

      if (!selectedDate) {
        setSelectedDate(ymdLocal(new Date()));
      }
    } finally {
      setLoading(false);
    }
  }

  async function refreshStatus() {
    try {
      const st = await fetchEnvironmentStatus();
      setAlerts(st.alerts || []);

      for (const a of st.alerts || []) {
        prevAlertActiveRef.current[a.param] = !!a.active;
      }
    } catch {
      // ignore
    }
  }

  async function refreshHealth() {
    try {
      const h = await fetchEnvironmentHealth();
      setHealth(h);
      setHealthError(false);
    } catch {
      setHealthError(true);
    }
  }

  async function applyProfile(next) {
    setProfileUpdating(true);

    try {
      const saved = next;
      const nextProfile = { 
        mushroom_type: next.mushroom_type, 
        stage: saved?.stage ?? next.stage 
      };
      setProfile(nextProfile);

      // DO NOT: setAlerts([])  -> this is what causes the “jump”
      // DO NOT: immediately shrink the UI

      // Now fetch new status and replace alerts in one shot
      const st = await fetchEnvironmentStatus();
      setAlerts(st.alerts || []);

      // Reset tracking AFTER we have new alerts (optional)
      const nextPrev = { temperature: false, humidity: false };
      for (const a of st.alerts || []) nextPrev[a.param] = !!a.active;
      prevAlertActiveRef.current = nextPrev;
    } catch (_e) {
      // optional: show something / keep old alerts
    } finally {
      setProfileUpdating(false);
    }
  }


  useEffect(() => {
    loadInitial();

    timerRef.current = setInterval(() => {
      refreshStatus();
      refreshHealth();
    }, 5000);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (loading) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.loadingWrap}>
          <ActivityIndicator />
          <Text style={styles.subtle}>Loading environment data...</Text>
        </View>
      </SafeAreaView>
    );
  }

  const activeAlerts = (alerts || []).filter((a) => a.active);

  const dateForButtons = selectedDate ?? ymdLocal(new Date());

  const graphHint =
    graphMode === 'last_1h'
      ? 'Last 1 hour (5-min avg)'
      : selectedDate
      ? `Date view (${selectedDate})`
      : 'Date view';



  
  const tempSubtitle = range ? `Target ${range.tempMin}–${range.tempMax}°C` : null;
  const rhSubtitle = range ? `Target ${range.rhMin}–${range.rhMax}%` : null;
  const co2Subtitle = hasAnyCo2 ? `Target ${co2RangeLabel}` : 'No CO₂ range for this variety';

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={true}
        
      >
        <View style={styles.header}>
          
          <Chip tone={headerStatus.tone} text={headerStatus.text} />
        </View>
        <Text style={styles.headerSub}>{headerSubline}</Text>
        {!health && healthError ? (
          <Text style={[styles.subtle, { marginTop: 6 }]}>Unable to read sensor status.</Text>
        ) : null}
        {health && !health.online ? (
          <Text style={[styles.subtle, { marginTop: 6 }]}>
            No data received recently. Check ESP32 power/Wi-Fi and server IP.
          </Text>
        ) : null}

        <Card title="Live readings">
          <View style={styles.tileRow}>
            <StatTile
              label="Temp"
              value={
                <TextInput
                  value={temperature}
                  onChangeText={setTemperature}
                  keyboardType="numeric"
                  style={{ color: C.text, fontSize: 22, fontWeight: '900', padding: 0, margin: 0, minWidth: 40 }}
                />
              }
              unit="°C"
              status={tempInRange === null ? 'muted' : tempInRange ? 'within' : 'out'}
              subtitle={tempSubtitle}
            />
            <StatTile
              label="RH"
              value={
                <TextInput
                  value={humidity}
                  onChangeText={setHumidity}
                  keyboardType="numeric"
                  style={{ color: C.text, fontSize: 22, fontWeight: '900', padding: 0, margin: 0, minWidth: 40 }}
                />
              }
              unit="%"
              status={rhInRange === null ? 'muted' : rhInRange ? 'within' : 'out'}
              subtitle={rhSubtitle}
            />
          </View>

          <View style={{ height: 10 }} />

          <StatTile
            label="CO₂ (estimated)"
            value={
              <TextInput
                value={co2}
                onChangeText={setCo2}
                keyboardType="numeric"
                style={{ color: C.text, fontSize: 22, fontWeight: '900', padding: 0, margin: 0, minWidth: 60 }}
              />
            }
            unit="ppm"
            status={co2InRange === null ? 'muted' : co2InRange ? 'within' : 'out'}
            subtitle={co2Subtitle}
          />
        </Card>




        <Card title="Mushroom profile">
          <View style={styles.rowBetween}>
            <Text style={styles.label}>Mushroom type</Text>
            <View style={[styles.selectBtn, { paddingVertical: 0, paddingHorizontal: 0, minWidth: 160, overflow: 'hidden' }]}>
              <Picker
                selectedValue={profile.mushroom_type || 'Milky Mushroom'}
                onValueChange={(itemValue) => {
                  const next = { ...profile, mushroom_type: itemValue };
                  setProfile(next);
                  if (next.mushroom_type && next.stage) applyProfile(next);
                }}
                style={{ height: 40, width: '100%', color: C.text }}
                dropdownIconColor={C.text}
              >
                {mushroomItems.map(item => (
                  <Picker.Item key={item.key} label={item.label} value={item.key} />
                ))}
              </Picker>
            </View>
          </View>

          <View style={[styles.rowBetween, { marginTop: 10 }]}>
            <Text style={styles.label}>Stage</Text>
            <Pressable style={styles.selectBtn} onPress={() => setShowStageModal(true)}>
              <Text style={styles.selectBtnText}>{stageLabel ?? 'Select'}</Text>
            </Pressable>
          </View>

          {range ? (
            <View style={{ marginTop: 14 }}>
              <Text style={[styles.sectionTitle, { marginTop: 8, marginBottom: 18 }]}>
                Optimal comparison
              </Text>


              <View style={styles.optRow}>
                <Text style={styles.optLeft}>Temp</Text>
                <Text style={styles.optMid}>
                  <Text style={styles.optMuted}>Target {range.tempMin}–{range.tempMax}°C</Text>
                </Text>
                <Text
                  style={[
                    styles.optRight,
                    tempInRange === null ? null : tempInRange ? styles.okText : styles.badText,
                  ]}
                >
                  {tempInRange === null ? '—' : tempInRange ? 'Within' : 'Out'}
                </Text>
              </View>

              <View style={[styles.optRow, { marginTop: 10 }]}>
                <Text style={styles.optLeft}>RH</Text>
                <Text style={styles.optMid}>
                  <Text style={styles.optMuted}>Target {range.rhMin}–{range.rhMax}%</Text>
                </Text>
                <Text
                  style={[
                    styles.optRight,
                    rhInRange === null ? null : rhInRange ? styles.okText : styles.badText,
                  ]}
                >
                  {rhInRange === null ? '—' : rhInRange ? 'Within' : 'Out'}
                </Text>
              </View>

              <View style={[styles.optRow, { marginTop: 10 }]}>
                <Text style={styles.optLeft}>CO₂</Text>
                <Text style={styles.optMid}>
                  <Text style={styles.optMuted}>
                    {hasAnyCo2 ? `Target ${co2RangeLabel}` : 'No target'}
                  </Text>
                </Text>
                <Text
                  style={[
                    styles.optRight,
                    co2InRange === null ? null : co2InRange ? styles.okText : styles.badText,
                  ]}
                >
                  {co2InRange === null ? '—' : co2InRange ? 'Within' : 'Out'}
                </Text>
              </View>
            </View>
          ) : (
            <Text style={styles.subtle}>Select mushroom type and stage to see optimal ranges.</Text>
          )}

        </Card>

        <Card title="Graphs">
          {graphData.length === 0 ? (
            <Text style={[styles.subtle, { marginTop: 4 }]}>No data yet</Text>
          ) : (
            <View style={{ marginTop: 4 }}>
              <Text style={styles.sectionTitle}>Temperature Graph</Text>
              <SimpleLineChart
                points={graphData}
                field="temperature"
                yMin={range?.tempMin || 0}
                yMax={range?.tempMax || 50}
              />

              <Text style={[styles.sectionTitle, { marginTop: 16 }]}>Humidity Graph</Text>
              <SimpleLineChart
                points={graphData}
                field="humidity"
                yMin={range?.rhMin || 0}
                yMax={range?.rhMax || 100}
              />

              <Text style={[styles.sectionTitle, { marginTop: 16 }]}>CO₂ Graph</Text>
              <SimpleLineChart
                points={graphData}
                field="co2"
                yMin={range?.co2Min || 0}
                yMax={range?.co2Max || 5000}
              />
            </View>
          )}
        </Card>





        <SelectModal
          visible={showStageModal}
          title="Select stage"
          items={stageItems}
          onClose={() => setShowStageModal(false)}
          onPick={async (item) => {
            setShowStageModal(false);
            const next = { ...profile, stage: item.key };
            if (next.mushroom_type && next.stage) await applyProfile(next);
            else setProfile(next);
          }}
        />


      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: C.bg },
  container: { flex: 1, paddingHorizontal: 16, paddingVertical: 16 },
  scrollContent: { paddingBottom: 32 },

  loadingWrap: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 10 },

  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  headerSub: { marginTop: 10, color: C.muted, fontSize: 13 },

  subtle: { color: C.muted, marginTop: 10, fontSize: 12 },

  card: {
    backgroundColor: C.surface,
    borderRadius: 18,
    padding: 14,
    marginTop: 14,
    borderWidth: 1,
    borderColor: C.border,
    shadowColor: '#0F172A',
    shadowOpacity: 0.08,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 6 },
    elevation: 2,
  },
  cardHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 },
  cardTitle: { color: C.text, fontWeight: '800', fontSize: 16 },

  sectionTitle: { color: C.text, fontWeight: '800', marginBottom: 8 },

  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 999,
    paddingVertical: 5,
    paddingHorizontal: 10,
    backgroundColor: 'transparent',
  },

  chipText: { fontSize: 12, fontWeight: '800' },

  tileRow: { flexDirection: 'row', gap: 10 },
  tile: {
    flex: 1,
    backgroundColor: C.surface2,
    borderRadius: 16,
    padding: 12,
    borderWidth: 1,
    borderColor: C.border,
  },
  tileTopRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  tileLabel: { color: C.muted, fontSize: 12, fontWeight: '700' },
  tileValue: { color: C.text, fontSize: 22, fontWeight: '900', marginTop: 8 },
  tileUnit: { color: C.muted, fontSize: 12, fontWeight: '800' },
  tileSub: { color: C.muted, fontSize: 12, marginTop: 6 },

  alertBanner: {
    flexDirection: 'row',
    gap: 10,
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderRadius: 14,
    borderWidth: 1,
    marginTop: 10,
  },
  alertDot: {
    width: 10,
    height: 10,
    borderRadius: 99,
    marginTop: 4,
  },
  alertTitle: { color: C.text, fontSize: 14, fontWeight: '900' },
  alertMsg: { color: C.muted, fontSize: 13, marginTop: 2 },
  alertRight: { fontSize: 13, fontWeight: '900', marginLeft: 8 },

  rowBetween: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  label: { color: C.muted, fontWeight: '700' },

  selectBtn: {
    paddingVertical: 9,
    paddingHorizontal: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: C.border,
    backgroundColor: '#FFFFFF',
    maxWidth: 220,
  },
  selectBtnText: { color: C.text, fontWeight: '800' },

  okText: { color: C.ok, fontWeight: '900' },
  badText: { color: C.bad, fontWeight: '900' },

  optRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  optLeft: { width: 46, color: C.text, fontWeight: '900' },
  optMid: { flex: 1, color: C.text, fontWeight: '800' },
  optMuted: { color: C.muted, fontWeight: '700' },
  optRight: { minWidth: 54, textAlign: 'right', color: C.muted, fontWeight: '900' },

  segmentWrap: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 8,
  },
  segmentBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: C.border,
    backgroundColor: C.surface,
    alignItems: 'center',
  },
  segmentBtnActive: {
    backgroundColor: 'rgba(37, 99, 235, 0.10)',
    borderColor: 'rgba(37, 99, 235, 0.28)',
  },
  segmentText: { color: C.text, fontWeight: '900' },
  segmentTextActive: { color: C.primary },
  segmentSub: { color: C.muted, fontSize: 11, marginTop: 2, fontWeight: '800' },
  segmentSubActive: { color: 'rgba(37, 99, 235, 0.85)' },


  primaryBtn: {
    marginTop: 12,
    paddingVertical: 12,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(37, 99, 235, 0.28)',
    backgroundColor: 'rgba(37, 99, 235, 0.10)',
    alignItems: 'center',
  },
  primaryBtnText: { color: C.primary, fontWeight: '900' },


  recRightGroup: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  recChevron: { color: C.faint, fontSize: 14, fontWeight: '900' },

  recItem: {
    borderWidth: 1,
    borderColor: C.border,
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 12,
    marginBottom: 10,
  },
  recItemExpanded: {
    backgroundColor: 'rgba(37, 99, 235, 0.06)',
    borderColor: 'rgba(37, 99, 235, 0.22)',
  },
  recTopRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 },
  recHint: { color: C.muted, marginTop: 6, fontSize: 12, lineHeight: 16 },
  recDetails: { marginTop: 10, paddingTop: 10, borderTopWidth: 1, borderTopColor: C.border },
  recDetailText: { color: C.muted, fontSize: 12, lineHeight: 18, marginTop: 4 },

  showMoreBtn: {
    alignSelf: 'flex-start',
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: C.border,
    backgroundColor: '#FFFFFF',
    marginTop: 2,
  },
  showMoreText: { color: C.text, fontWeight: '900', fontSize: 12 },

  recTitle: { color: C.text, fontWeight: '900' },
  recScore: { color: C.text, fontWeight: '900', minWidth: 60, textAlign: 'right' },

  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.35)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
  },
  modalCard: {
    width: '100%',
    maxWidth: 420,
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 14,
    borderWidth: 1,
    borderColor: C.border,
    maxHeight: '80%',
  },
  modalTitle: { color: C.text, fontWeight: '900', marginBottom: 12, fontSize: 16 },
  modalItem: { paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: C.border },
  modalItemText: { color: C.text, fontWeight: '800' },
  modalEmpty: { color: C.muted, paddingVertical: 12, fontSize: 12 },
  modalCloseBtn: {
    marginTop: 12,
    paddingVertical: 10,
    borderRadius: 14,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: C.border,
  },
  modalCloseText: { color: C.text, fontWeight: '900' },
});


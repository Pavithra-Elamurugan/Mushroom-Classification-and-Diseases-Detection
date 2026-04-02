// import { BACKEND_URL } from './api';

// export async function fetchEnvironmentStatus() {
//   const res = await fetch(`${BACKEND_URL}/api/v1/environment/status`);
//   if (!res.ok) throw new Error('Failed to fetch environment status');
//   return res.json(); // now returns { reading, profile, optimal_range, alerts }
// }


// export async function fetchEnvironmentOptions() {
//   const res = await fetch(`${BACKEND_URL}/api/v1/environment/options`);
//   if (!res.ok) throw new Error('Failed to fetch environment options');
//   return res.json();
// }

// export async function fetchEnvironmentProfile() {
//   const res = await fetch(`${BACKEND_URL}/api/v1/environment/profile`);
//   if (!res.ok) throw new Error('Failed to fetch environment profile');
//   return res.json();
// }

// export async function updateEnvironmentProfile(profile) {
//   const res = await fetch(`${BACKEND_URL}/api/v1/environment/profile`, {
//     method: 'PUT',
//     headers: { 'Content-Type': 'application/json' },
//     body: JSON.stringify(profile),
//   });
//   if (!res.ok) throw new Error('Failed to update environment profile');
//   return res.json();
// }

// export async function fetchOptimalRange(mushroom_type, stage) {
//   const url = `${BACKEND_URL}/api/v1/environment/optimal-range?mushroom_type=${encodeURIComponent(
//     mushroom_type
//   )}&stage=${encodeURIComponent(stage)}`;
//   const res = await fetch(url);
//   if (!res.ok) throw new Error('Failed to fetch optimal range');
//   return res.json();
// }

// export async function fetchEnvironmentHistory(range, date) {
//   let url = `${BACKEND_URL}/api/v1/environment/history?range=${encodeURIComponent(range)}`;
//   if (range === 'date' && date) url += `&date=${encodeURIComponent(date)}`;

//   const res = await fetch(url);
//   if (!res.ok) throw new Error('Failed to fetch environment history');
//   return res.json();
// }

// export async function fetchEnvironmentAvailableDates() {
//   const res = await fetch(`${BACKEND_URL}/api/v1/environment/available-dates`);
//   if (!res.ok) throw new Error('Failed to fetch available dates');
//   return res.json();
// }

// export async function fetchEnvironmentRecommendation(source, date) {
//   let url = `${BACKEND_URL}/api/v1/environment/recommendation?source=${encodeURIComponent(source)}`;
//   if (source === 'date' && date) url += `&date=${encodeURIComponent(date)}`;

//   const res = await fetch(url);
//   if (!res.ok) throw new Error('Failed to fetch recommendation');
//   return res.json();
// }

// export async function fetchEnvironmentHealth() {
//   const res = await fetch(`${BACKEND_URL}/api/v1/environment/health`);
//   if (!res.ok) throw new Error('Failed to fetch environment health');
//   return res.json();
// }
// MOCK DATA VERSION (NO HARDWARE NEEDED)

export async function fetchEnvironmentStatus() {
  return {
    reading: {
      temperature: 25,
      humidity: 82,
      co2: 1200
    },
    profile: {
      mushroom_type: "Milky Mushroom",
      stage: "spawn_run"
    },
    optimal_range: {
      temp_min: 25,
      temp_max: 30,
      rh_min: 80,
      rh_max: 90,
      co2_min: 500,
      co2_max: 5000
    },
    alerts: []
  };
}

export async function fetchEnvironmentOptions() {
  return {
    mushrooms: [
      "Milky Mushroom",
      "Oyster Mushroom",
      "Button Mushroom"
    ],
    stages: [
      { key: "spawn_run", label: "Spawn Run" },
      { key: "fruiting", label: "Fruiting" }
    ]
  };
}

export async function fetchEnvironmentProfile() {
  return {
    mushroom_type: "Milky Mushroom",
    stage: "spawn_run"
  };
}

export async function fetchOptimalRange() {
  return {
    temp_min: 25,
    temp_max: 30,
    rh_min: 80,
    rh_max: 90,
    co2_min: 500,
    co2_max: 5000
  };
}

export async function fetchEnvironmentHistory() {
  return {
    points: [
      { ts: "2026-03-02T10:00:00", temperature: 26, humidity: 82, co2: 1200 },
      { ts: "2026-03-02T10:10:00", temperature: 27, humidity: 84, co2: 1300 },
      { ts: "2026-03-02T10:20:00", temperature: 28, humidity: 85, co2: 1400 },
      { ts: "2026-03-02T10:30:00", temperature: 27, humidity: 83, co2: 1350 }
    ]
  };
}

export async function fetchEnvironmentAvailableDates() {
  return {
    dates: ["2026-03-02"]
  };
}

export async function fetchEnvironmentRecommendation() {
  return {
    temperature: 26,
    humidity: 83,
    recommendations: [
      {
        mushroom_type: "Milky Mushroom",
        score: 0.2,
        reason: "Temperature and humidity match optimal range"
      },
      {
        mushroom_type: "Oyster Mushroom",
        score: 0.5,
        reason: "Humidity acceptable but temperature slightly high"
      }
    ]
  };
}

export async function fetchEnvironmentHealth() {
  return {
    online: true,
    seconds_since_last: 3
  };
}
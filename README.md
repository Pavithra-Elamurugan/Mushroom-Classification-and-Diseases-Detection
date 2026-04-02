🍄 Smart Mushroom Cultivation Analytics Framework

An AI-powered mobile application that helps optimize mushroom farming using environmental monitoring, image-based disease detection, type classification, and growth prediction.

🚀 Overview

Mushroom cultivation requires precise control of environmental conditions. This project provides a smart decision-support system that allows users to:

Monitor environmental conditions (Temperature, Humidity, CO₂)
Detect diseases from images
Classify mushroom types
Predict growth stages and yield
Get actionable recommendations
🎯 Features
🌡️ Environmental Monitoring
Analyze temperature, humidity, and CO₂ values with real-time feedback and graph visualization.
🍄 Mushroom Type Classification
Identify mushroom varieties using a TFLite deep learning model.
🦠 Disease Detection
Detect diseases like Black Mold and Green Mold using a CNN model.
🐛 Pest Detection
Identify pests and get treatment suggestions.
📈 Growth Prediction
Predict growth stage, harvest window, and expected yield dynamically.
🏗️ System Architecture
User (Mobile App)
        ↓
React Native (Expo)
        ↓
FastAPI Backend
        ↓
ML Models (CNN + TFLite)
        ↓
PostgreSQL Database
🛠️ Tech Stack
📱 Frontend
React Native (Expo)
React Navigation
Expo Image Picker
SVG Charts
⚙️ Backend
FastAPI (Python)
PostgreSQL
Pydantic
🤖 Machine Learning
TensorFlow / Keras (Disease Detection)
TFLite MobileNetV2 (Type Classification)
📊 Datasets
Environmental Data
Temperature (°C), Humidity (%RH), CO₂ (ppm) — user input
Disease Dataset (Images)
Healthy, Black Mold, Green Mold
Type Dataset (Images)
Abalone, Button, Milky, Oyster, Paddy Straw
📁 Project Structure
project/
│
├── backend/
│   ├── main.py
│   ├── models/
│   └── app/
│
├── MobileAppExpo/
│   ├── App.js
│   └── src/screens/
│
└── docs/
    └── README.md
⚙️ Installation
Backend
cd backend
pip install -r requirements.txt
uvicorn main:app --reload
Frontend
cd MobileAppExpo
npm install
npx expo start
📸 Usage
Enter environmental values
Upload mushroom image
View predictions and insights
Monitor growth and recommendations
🔮 Future Improvements
IoT sensor integration
Cloud deployment
Advanced ML models
Multi-language support
📌 Conclusion

This project demonstrates how AI + mobile technology can modernize agriculture by providing intelligent insights, improving yield, and reducing losses in mushroom cultivation.

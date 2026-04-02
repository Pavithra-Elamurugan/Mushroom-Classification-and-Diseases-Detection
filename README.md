🍄 Smart Mushroom Cultivation Analytics Framework

A comprehensive AI-powered decision-support system designed to enhance mushroom cultivation through intelligent monitoring, predictive analytics, and image-based classification. This system empowers small and medium-scale farmers by providing data-driven insights, reducing crop losses, and improving yield quality.

🚀 Project Overview

Mushroom cultivation is highly sensitive to environmental conditions such as temperature, humidity, and CO₂ levels. Even slight deviations can significantly impact growth, leading to contamination or reduced productivity.

This project introduces a smart, software-driven solution that integrates:

Real-time environmental analysis (manual input-based)
AI-powered disease detection
Mushroom type classification
Growth prediction and yield estimation
Pest identification and recommendations

The system eliminates dependency on traditional manual monitoring and provides automated insights and recommendations through an intuitive mobile interface.

🎯 Objectives
Improve mushroom yield and quality using intelligent predictions
Detect diseases early using image-based AI models
Assist farmers in identifying mushroom types accurately
Provide actionable recommendations based on environmental conditions
Enable easy-to-use mobile-based monitoring without IoT dependency
🧠 Core Modules
🌡️ 1. Environmental Monitoring

This module analyzes user-entered environmental parameters such as temperature, humidity, and CO₂ levels. It compares them against optimal cultivation ranges and provides:

Real-time feedback
Deviation alerts
Recommendations for corrective actions
Historical trend visualization through graphs
🍄 2. Mushroom Type Classification

An image-based deep learning model (MobileNetV2 - TFLite) is used to classify mushroom varieties:

Classes: Abalone, Button, Milky, Oyster, Paddy Straw
Outputs top predictions with confidence scores
Includes validation to avoid “unknown” predictions
🦠 3. Disease Detection

This module uses a CNN-based model (TensorFlow/Keras) to detect diseases:

Classes: Healthy, Black Mold, Green Mold
Performs image preprocessing and classification
Provides confidence score and treatment suggestions
Includes thresholding to reject unclear images
🐛 4. Pest Detection

A lightweight module that identifies common agricultural pests:

Uses rule-based or simulated detection logic
Provides organic and preventive solutions
Can be extended with AI models in future
📈 5. Growth Prediction

A rule-based prediction engine that estimates:

Current growth stage (Spawn Run → Harvest)
Expected yield based on mushroom type
Predicted harvest window
Stage-wise progress visualization

The module dynamically updates predictions based on:

Day count
Environmental inputs
Mushroom type
📊 Data Handling

The system uses two major data types:

1. Environmental Dataset
Temperature (°C)
Humidity (%RH)
CO₂ Level (ppm)
Source: User input

Used for:

Growth prediction
Recommendations
Graph visualization
2. Image-Based Dataset
Disease Dataset: Healthy, Black Mold, Green Mold
Type Dataset: 5 mushroom varieties
Format: JPG/PNG

Used for:

CNN model training (Disease detection)
TFLite model inference (Type classification)

// import { BACKEND_URL } from "./api";

// export async function predictDiseaseFromImage(imageUri) {
//   try {
//     const formData = new FormData();

//     // Image file
//     formData.append("file", {
//       uri: imageUri,
//       name: "mushroom.jpg",
//       type: "image/jpeg",
//     });

//     // Required field for backend
//     formData.append("bag_id", "default_bag");

//     console.log("Sending request to:", `${BACKEND_URL}/api/v1/disease/predict`);
//     console.log("Image URI:", imageUri);

//     const response = await fetch(`${BACKEND_URL}/api/v1/disease/predict`, {
//       method: "POST",
//       body: formData,
//     });

//     if (!response.ok) {
//       const errorText = await response.text();
//       console.log("Backend error:", errorText);
//       throw new Error("Prediction failed");
//     }

//     const data = await response.json();

//     console.log("Prediction response:", data);

//     return data;

//   } catch (error) {
//     console.log("API error:", error);
//     throw error;
//   }
// }

import { BACKEND_URL } from "./api";

export async function predictDiseaseFromImage(imageUri) {
  try {
    const formData = new FormData();

    // Convert the image URI to a Blob (required for web)
    const response = await fetch(imageUri);
    const blob = await response.blob();

    formData.append("file", blob, "mushroom.jpg");
    formData.append("bag_id", "default_bag");

    const apiResponse = await fetch(`${BACKEND_URL}/api/v1/disease/predict`, {
      method: "POST",
      body: formData,
    });

    if (!apiResponse.ok) {
      const errorText = await apiResponse.text();
      console.log("Backend error:", errorText);
      throw new Error("Prediction failed");
    }

    const data = await apiResponse.json();
    console.log("Prediction response:", data);

    return data;
  } catch (error) {
    console.log("API error:", error);
    throw error;
  }
}

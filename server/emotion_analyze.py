import sys
import json
import base64
import cv2
import numpy as np
from deepface import DeepFace

def analyze_emotion():
    try:
        # Read base64 image from stdin
        input_data = sys.stdin.read()
        if not input_data:
            print(json.dumps({"error": "No input data provided"}))
            return

        # Decode base64
        try:
            # Handle data URL prefix if present
            if "base64," in input_data:
                input_data = input_data.split("base64,")[1]
            
            img_bytes = base64.b64decode(input_data)
            nparr = np.frombuffer(img_bytes, np.uint8)
            img = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
        except Exception as e:
            print(json.dumps({"error": f"Failed to decode image: {str(e)}"}))
            return

        if img is None:
            print(json.dumps({"error": "Failed to decode image data"}))
            return

        # Analyze emotions using DeepFace
        # DeepFace.analyze returns a list of dictionaries (one per face)
        # We'll use enforce_detection=False to avoid errors when no face is detected
        result = DeepFace.analyze(
            img_path=img,
            actions=['emotion'],
            enforce_detection=False,
            silent=True
        )

        # Handle both list and dict responses (DeepFace can return either)
        if isinstance(result, list):
            if len(result) == 0:
                print(json.dumps({"emotions": {}, "dominant_emotion": "neutral", "confidence": 0}))
                return
            result = result[0]

        # Extract emotion data
        emotions = result.get('emotion', {})
        dominant_emotion = result.get('dominant_emotion', 'neutral')
        
        # Convert numpy values to Python native types for JSON serialization
        emotions = {k: float(v) for k, v in emotions.items()}
        
        # Get confidence for dominant emotion
        confidence = emotions.get(dominant_emotion, 0) / 100.0  # Convert to 0-1 range

        output = {
            "emotions": emotions,
            "dominant_emotion": str(dominant_emotion),
            "confidence": float(confidence)
        }
        
        print(json.dumps(output))

    except Exception as e:
        print(json.dumps({"error": str(e)}))

if __name__ == "__main__":
    analyze_emotion()

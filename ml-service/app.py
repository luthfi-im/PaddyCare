import io
import os
import numpy as np
from flask import Flask, request, jsonify
from flask_cors import CORS
from PIL import Image
import tensorflow as tf

app = Flask(__name__)
CORS(app)

# =========================================================
# KONFIGURASI
# =========================================================
# Ganti nama file model ke versi yang sudah dioptimasi
MODEL_PATH = os.environ.get("MODEL_PATH", "model_padi_optimized.keras")
IMG_SIZE = (224, 224)

CLASS_NAMES = [
    "bacterial_leaf_blight",
    "bacterial_leaf_streak",
    "bacterial_panicle_blight",
    "blast",
    "brown_spot",
    "dead_heart",
    "downy_mildew",
    "hispa",
    "normal",
    "tungro",
]

model = None

def load_model():
    global model
    print(f"Memuat model dari: {MODEL_PATH} ...")
    model = tf.keras.models.load_model(MODEL_PATH)
    print("Model berhasil dimuat.")

def preprocess_image(image_bytes: bytes) -> np.ndarray:
    """Ubah bytes gambar upload menjadi array siap-prediksi (1, 224, 224, 3)."""
    img = Image.open(io.BytesIO(image_bytes)).convert("RGB")
    img = img.resize(IMG_SIZE)
    arr = np.array(img, dtype=np.float32) / 255.0
    arr = np.expand_dims(arr, axis=0)
    return arr

@app.route("/health", methods=["GET"])
def health():
    return jsonify({"status": "ok", "model_loaded": model is not None})

@app.route("/predict", methods=["POST"])
def predict():
    if model is None:
        return jsonify({"error": "Model belum dimuat di server."}), 503

    if "image" not in request.files:
        return jsonify({"error": "Tidak ada file gambar yang dikirim (field 'image')."}), 400

    file = request.files["image"]
    image_bytes = file.read()

    try:
        input_array = preprocess_image(image_bytes)
    except Exception as e:
        return jsonify({"error": f"Gagal memproses gambar: {str(e)}"}), 400

    predictions = model.predict(input_array)[0]

    top_idx = int(np.argmax(predictions))
    result = {
        "predicted_class": CLASS_NAMES[top_idx],
        "confidence": float(predictions[top_idx]),
        "all_probabilities": {
            CLASS_NAMES[i]: float(predictions[i]) for i in range(len(CLASS_NAMES))
        },
    }
    return jsonify(result)

load_model()

if __name__ == "__main__":
    port = int(os.environ.get("PORT", 8000))
    app.run(host="0.0.0.0", port=port, debug=False)
import io
import json
import os
import time
import warnings
from typing import Union

import numpy as np
import tensorflow as tf
from fastapi import File, UploadFile
from PIL import Image

from app.core.steps import step

warnings.filterwarnings("ignore")

working_dir = os.path.dirname(os.path.abspath(__file__))
model_path = os.path.join(working_dir, "trained_model", "crop_disease_model.keras")
class_names_path = os.path.join(working_dir, "trained_model", "class_names.json")

_model = None
_class_names = None


def get_model():
    global _model
    if _model is None:
        if not os.path.exists(model_path):
            raise FileNotFoundError(f"Model not found at: {model_path}")
        step("MODEL", "Loading trained model (first request only)...")
        start = time.perf_counter()
        _model = tf.keras.models.load_model(model_path)
        step("MODEL", f"Loaded in {time.perf_counter() - start:.2f}s "
                      f"({_model.count_params():,} parameters)")
    else:
        step("MODEL", "Using model already in memory")
    return _model


def get_class_names() -> list[str]:
    global _class_names
    if _class_names is None:
        if not os.path.exists(class_names_path):
            raise FileNotFoundError(f"class_names.json not found at: {class_names_path}")
        with open(class_names_path, "r", encoding="utf-8") as f:
            data = json.load(f)
        if isinstance(data, list):
            _class_names = [str(item) for item in data]
        elif isinstance(data, dict):
            _class_names = [str(data[str(i)]) for i in range(len(data)) if str(i) in data]
        else:
            raise ValueError(f"Unsupported JSON format in {class_names_path}")
        step("MODEL", f"Loaded {len(_class_names)} class names")
    return _class_names


def _get_target_size(model, default_size=(128, 128)) -> tuple[int, int]:
    shape = model.input_shape
    if isinstance(shape, list):
        shape = shape[0]
    height = shape[1] or default_size[0]
    width = shape[2] or default_size[1]
    return int(height), int(width)


def load_and_preprocess_image(image_input, target_size=(128, 128)):
    height, width = target_size[0], target_size[1]
    img = Image.open(image_input).convert("RGB")
    step("IMAGE", f"Opened image: {img.width}x{img.height} pixels, converted to RGB")
    img = img.resize((width, height))
    step("IMAGE", f"Resized to {width}x{height}")
    img_array = np.array(img)
    img_array = np.expand_dims(img_array, axis=0)
    img_array = img_array.astype("float32") / 255.0
    step("IMAGE", f"Scaled pixels to 0-1, tensor shape {img_array.shape}")
    return img_array


def _name_of(index: int, class_names: list[str]) -> str:
    if 0 <= index < len(class_names):
        return class_names[index]
    return f"Class_{index}"


def predict_image_class(model, image_input, class_names: list[str]):
    target_size = _get_target_size(model, default_size=(128, 128))
    preprocessed_img = load_and_preprocess_image(image_input, target_size=target_size)

    step("AI", "Running the neural network...")
    start = time.perf_counter()
    predictions = model.predict(preprocessed_img, verbose=0)
    step("AI", f"Inference finished in {(time.perf_counter() - start) * 1000:.0f} ms")

    step("AI", "Top 3 predictions:")
    for rank, i in enumerate(np.argsort(predictions[0])[::-1][:3], start=1):
        step("AI", f"   {rank}. {_name_of(int(i), class_names):<45} "
                   f"{float(predictions[0][i]):.2%}")

    predicted_class_index = int(np.argmax(predictions, axis=1)[0])
    confidence = float(predictions[0][predicted_class_index])
    predicted_class_name = _name_of(predicted_class_index, class_names)

    step("RESULT", f"{predicted_class_name} ({confidence:.2%} confidence)")
    return predicted_class_name, confidence, predicted_class_index


async def predict(
    file: Union[UploadFile, bytes, bytearray, Image.Image, io.BytesIO, str, os.PathLike] = File(...)
) -> dict:
    model = get_model()
    class_names = get_class_names()

    if isinstance(file, (bytes, bytearray)):
        if not file:
            raise ValueError("Uploaded file is empty")
        source = io.BytesIO(file)
    elif isinstance(file, Image.Image):
        buf = io.BytesIO()
        file.convert("RGB").save(buf, format="PNG")
        buf.seek(0)
        source = buf
    elif hasattr(file, "read"):
        contents = file.read()
        if hasattr(contents, "__await__"):
            contents = await contents
        if not contents:
            raise ValueError("Uploaded file is empty")
        source = io.BytesIO(contents)
    elif isinstance(file, (str, os.PathLike)):
        source = file
    else:
        raise TypeError(f"Unsupported input type for predict(): {type(file)}")

    disease_name, confidence, class_idx = predict_image_class(model, source, class_names)
    return {
        "disease": disease_name,
        "confidence": round(confidence, 4),
        "class_index": class_idx,
    }

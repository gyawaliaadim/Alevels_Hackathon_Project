
import keras
import os
import json
import tensorflow as tf

working_dir = os.path.dirname(os.path.abspath(__file__))
MODEL_PATH = os.path.join(
    working_dir, "trained_model", "crop_disease_model.keras"
)

model = tf.keras.models.load_model(
    MODEL_PATH,
    compile=False
)

# ==========================================
# GENERAL MODEL INFORMATION
# ==========================================

print("\n========== MODEL INFORMATION ==========")

model.summary()

print("Total parameters:", model.count_params())
print("Input shape:", model.input_shape)
print("Output shape:", model.output_shape)
print("Number of layers:", len(model.layers))
print("Model name:", model.name)

# # ==========================================
# # LAYER-BY-LAYER INSPECTION
# # ==========================================

# print("\n========== LAYER INSPECTION ==========")

# for i, layer in enumerate(model.layers):

#     print(f"\n{'=' * 60}")
#     print(f"Layer {i + 1}: {layer.name}")
#     print("Type:", layer.__class__.__name__)

#     # Handle multiple outputs
#     outputs = layer.output

#     if isinstance(outputs, (list, tuple)):
#         for j, output in enumerate(outputs):
#             print(f"Output {j + 1} shape:", output.shape)
#     else:
#         print("Output shape:", outputs.shape)

#     print("Parameters:", layer.count_params())
#     print("Trainable:", layer.trainable)

#     # Inspect nested models
#     if isinstance(layer, tf.keras.Model):
#         print("\nNested model:", layer.name)
#         print("Nested layers:", len(layer.layers))
#         print("Nested parameters:", layer.count_params())

# # ==========================================
# # MODEL CONFIGURATION
# # ==========================================

# print("\n========== MODEL CONFIGURATION ==========")

# config = model.get_config()

# config_path = os.path.join(working_dir, "model_config.json")

# with open(config_path, "w") as f:
#     json.dump(config, f, indent=4, default=str)

# # ==========================================
# # MODEL WEIGHTS
# # ==========================================

# print("\n========== MODEL WEIGHTS ==========")

# for layer in model.layers:

#     print(f"\nLayer: {layer.name}")

#     weights = layer.get_weights()

#     if not weights:
#         print("No weights")
#         continue

#     for i, weight in enumerate(weights):
#         print(f"Weight {i + 1}:")
#         print("  Shape:", weight.shape)
#         print("  Mean:", weight.mean())
#         print("  Std:", weight.std())

# # ==========================================
# # EXPORT ARCHITECTURE
# # ==========================================

# architecture_path = os.path.join(
#     working_dir, "model_architecture.json"
# )

# with open(architecture_path, "w") as f:
#     f.write(model.to_json())

# print("\n========== EXPORT COMPLETE ==========")
# print("Architecture:", architecture_path)
# print("Configuration:", config_path)

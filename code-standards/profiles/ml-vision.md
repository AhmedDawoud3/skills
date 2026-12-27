# Profile: ML / Deep Learning & Vision

Applies to PyTorch, Vision Transformer, computer vision, and ML research/engineering repositories. Combines with `profiles/python-astral.md`.

## 1. Architecture: Separate Math, Model, Data, and Training

Follow SOLID and the ~300–350 line soft ceiling by splitting ML pipelines into clean, independently testable layers:

```text
src/<pkg>/
  config.py         # Frozen dataclass configs (validated once at CLI/YAML entry)
  domain/ or math/  # Pure losses, metrics (AbsRel, RMSE, delta1, scale-shift), geometry, transforms
  data/             # Dataset wrappers, collation, deterministic augmentations
  models/           # Backbone adapters, heads, pure nn.Module definitions (no training/IO logic)
  train/            # Training/eval loops, optimizer/scheduler wiring, checkpointing
  cli.py            # Thin entrypoint parsing args/config -> calling train/eval
```

- **Pure math & metrics stay pure**: Loss functions, depth/vision metrics, and coordinate/camera math must be pure tensor functions with zero dataset, filesystem, or logger coupling.
- **No hidden global state**: Pass `device`, `dtype`, `config`, and `rng`/`generator` explicitly rather than reading globals or hardcoding `"cuda"`.
- **Shape & dtype contracts**: Document tensor shapes/dtypes at module/function boundaries (e.g., `(B, 3, H, W)` float32 RGB, `(B, 1, H, W)` metric/relative depth) and assert invariants at entry boundaries.

## 2. Fast, Deterministic Testing (`just check` Must Run Without GPU/Datasets)

- **Default test suite runs fast on CPU** using tiny synthetic tensors (e.g., `B=2, H=32, W=32`) and tiny stub/random-init backbones — never download weights or require real datasets in `just test`.
- **Mark slow/GPU/dataset tests** with `@pytest.mark.slow` or `@pytest.mark.gpu` (`addopts = "-m 'not slow and not gpu'"`).
- **What to unit-test (TDD)**:
  - Output shapes, dtypes, and finite values (no NaN/Inf) across input sizes.
  - Loss & metric math properties (e.g., zero loss on identical prediction, scale-invariance, mask handling for invalid/zero depth pixels — use Hypothesis or parametrized edge cases).
  - Single synthetic overfit / backward-step smoke test proving gradients flow to trainable params without exploding.
  - Checkpoint save/load round-trip restoring exact weights and config.

## 3. Reproducibility & Artifact Hygiene

- Seed Python `random`, NumPy, and PyTorch deterministically from config; log exact seed, git commit hash, and resolved config alongside every run.
- **Never commit** weights (`*.pt`, `*.pth`, `*.ckpt`, `*.onnx`, `*.safetensors`), datasets, raw images, or run logs (`runs/`, `outputs/`, `wandb/`, `data/`). Add them to `.gitignore` at bootstrap.
- Keep exploratory notebooks (if any) out of `src/`; promote reusable code into tested modules under `src/<pkg>/`.

## 4. Environment, Local CUDA Reuse & Low-VRAM Hygiene

- **Reuse existing local CUDA PyTorch**: If the host already has a CUDA PyTorch installed, avoid re-downloading multi-GB wheels by putting `torch` in `[project.optional-dependencies]` (mapped to the CPU index on Linux CI) and bootstrapping locally with `uv venv --allow-existing --python <ver> --python-preference system --system-site-packages && uv sync`, while CI runs `uv sync --extra torch`. Disable stray global pytest plugins via `addopts` (e.g., `-p no:dash -p no:asyncio`) when using `--system-site-packages`.
- **Cross-platform OpenCV wheels**: Use environment markers (`opencv-python; sys_platform == 'win32'` and `opencv-python-headless; sys_platform != 'win32'`) when a project has local GUI/webcam demos plus headless Linux CI.
- **Explicit GPU memory release**: On 4–8 GB GPUs, explicitly release models between sequential benchmark or evaluation runs (`del model; gc.collect(); torch.cuda.empty_cache()`).

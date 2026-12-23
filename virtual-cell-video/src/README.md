Rebuilds the video around any recording of `../script.md`: `vid/build.sh recording.m4a name`.

Not stored here:
- in `tts/`: a venv `v` with `kokoro-onnx soundfile numpy scipy sherpa-onnx`; for the stand-in voice, `kokoro-v1.0.onnx` as `k.onnx` and `voices-v1.0.bin` as `voices.bin` (kokoro-onnx GitHub releases); `sherpa-onnx-nemo-ctc-en-conformer-small` unpacked (sherpa-onnx `asr-models` release)
- in `vid/`: `@fontsource-variable/instrument-sans` unpacked into `f/`
- Playwright with Chromium, and ffmpeg

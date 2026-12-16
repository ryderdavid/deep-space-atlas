# Deep Space Atlas

[Open the tour](https://ryder.works/deep-space-atlas/) · [Companion exoplanet tour](https://ryder.works/exoplanet-tour/)

Thirty narrated stops, each over a minute long, take you from the star nurseries of our galaxy to a deep field filled with distant galaxies. Use the arrow keys, thumbnail strip or object search. Swipe the image on a phone. On seven stops you can switch between the Hubble and Webb observations. Select the transcript icon beside the time to read the entire narration and control playback. Select **Full image** to see the uncropped frame, zoom and pan.

## Observations and credits

All 37 images are published observations from the [ESA/Hubble](https://esahubble.org/images/) and [ESA/Webb](https://esawebb.org/images/) archives. Each is credited individually in the tour and in [the image register](CREDITS.md). The observatories process and color-map the data, including light outside the visible spectrum. The tour uses archive JPEGs as supplied, with CSS cropping in some previews. The complete frames are available on demand. Dates are release dates, and quoted distances in light-years are approximate. Some objects have different archival estimates. The distance shown for a group or deep field refers to its main group or lensing cluster.

Images are distributed under [Creative Commons Attribution 4.0 International](https://creativecommons.org/licenses/by/4.0/). See the [Hubble](https://esahubble.org/copyright/) and [Webb](https://esawebb.org/copyright/) terms. This independent project is not endorsed by the observatories or space agencies.

## Site and production

GitHub Pages serves the static files in `docs/`. Open `docs/index.html` directly or use `python3 -m http.server --directory docs`. No build, API keys or external runtime dependencies are needed.

- Source data and image records are in `tools/archive.json`. Each archive ID maps to a thumbnail, screen JPEG and publication or large JPEG in `docs/images/`.
- Story rows in `tools/stories.txt` contain the type, headline, two paragraphs, image description and spoken name. The extra narrated paragraphs live in `tools/narration.txt`, in the same order. Run `python3 tools/compile.py` with ffprobe installed to rebuild `docs/objects.js`.
- The narration uses [Kokoro-82M](https://huggingface.co/hexgrad/Kokoro-82M), voice af_heart. To regenerate it, install kokoro-onnx, NumPy and ffmpeg. Place the [v1.0 model and voice bank](https://github.com/thewh1teagle/kokoro-onnx/releases/tag/model-files-v1.0) at /tmp/otherworlds.onnx and /tmp/otherworlds.bin. Run `python3 tools/narrate.py` with optional stop numbers and recompile the browser data.
- The bundled DM Sans font includes its [SIL Open Font License](docs/fonts/OFL.txt).
- Install Playwright and Chromium to run `python3 tools/test.py` locally or pass the deployed URL to exercise the live tour.
- Run `python3 tools/check_audio.py` with NumPy and SoundFile to check the decoded duration of each MP3, including audible signal beyond the one-minute mark.

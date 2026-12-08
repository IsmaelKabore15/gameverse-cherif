# Photo studio dependencies

- `@bg0/browser` 0.1.1: Apache-2.0, https://github.com/opencoredev/bg0
- BiRefNet-lite browser weights: MIT, `studioludens/birefnet-lite-512` revision `4a3c40c36c94093cc1e724d9ea428b8fa4b57dc7`, derived from ZhengPeng7/BiRefNet_lite. https://huggingface.co/studioludens/birefnet-lite-512
- Transformers.js: Apache-2.0, https://github.com/huggingface/transformers.js
- ONNX Runtime: MIT, https://github.com/microsoft/onnxruntime

The browser downloads approximately 192 MB of pinned model weights on first use and caches them when supported. Image bytes are processed locally; only owner-selected product photos are uploaded to the existing private product storage on save.

Segmentation is not a guarantee of faithful contours. Fine wires, transparent objects, low contrast, or multiple objects can produce imperfect masks. The owner must compare and approve the output; the original is always retained. PNG output preserves foreground colors and proportions without generative reconstruction or lossy JPEG recompression. Export is proportionally capped at 2000 pixels on the longest side to stay within existing storage limits; original-resolution files remain retained separately.

This is a static browser-only integration. Runtime binary storage is externalized through the project asset pointer; the JS adapter is served locally. No paid inference API is used. Existing Cloud storage quotas and traffic remain applicable.
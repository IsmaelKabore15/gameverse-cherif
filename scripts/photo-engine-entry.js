import { env } from '@huggingface/transformers';
env.backends.onnx.wasm.numThreads = 1;
env.backends.onnx.wasm.wasmPaths = '/wasm/';
export { removeBackground } from '@bg0/browser';
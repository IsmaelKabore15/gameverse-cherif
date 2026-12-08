import { env } from '@huggingface/transformers';
import runtimeAsset from '../src/assets/photo-studio-runtime.wasm.asset.json';
env.backends.onnx.wasm.numThreads = 1;
env.backends.onnx.wasm.wasmPaths = {
  mjs: new URL('/wasm/ort-wasm-simd-threaded.jsep.mjs', self.location.origin).href,
  wasm: new URL(runtimeAsset.url, 'https://gameverse-cherif.lovable.app').href,
};
export { removeBackground } from '@bg0/browser';
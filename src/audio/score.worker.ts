import { synthesize } from "./score";
const [left, right] = synthesize();
postMessage([left, right], { transfer: [left.buffer, right.buffer] });

export interface NeuralPulseEvent {
  clientX: number;
  clientY: number;
  strength: number;
}

type PulseListener = (event: NeuralPulseEvent) => void;

const listeners = new Set<PulseListener>();

export function subscribeNeuralPulse(listener: PulseListener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function emitNeuralPulse(clientX: number, clientY: number, strength = 1): void {
  const payload: NeuralPulseEvent = { clientX, clientY, strength };
  listeners.forEach((listener) => listener(payload));
}

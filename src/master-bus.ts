import { connectMasterLimiter, createMasterEq, type MasterEq } from './synth-bus';

export interface MasterBusOptions {
  eqLow?: number | undefined;
  eqMid?: number | undefined;
  eqHigh?: number | undefined;
  mediaStream?: boolean;
}

export interface MasterBus {
  master: GainNode;
  duck: GainNode;
  eq: MasterEq;
  limiter: DynamicsCompressorNode;
  streamDest?: MediaStreamAudioDestinationNode;
}

export function createMasterBus(
  ctx: BaseAudioContext,
  volume: number,
  options: MasterBusOptions = {},
): MasterBus {
  const master = ctx.createGain();
  master.gain.value = Math.min(1, Math.max(0, volume));
  const duck = ctx.createGain();
  duck.gain.value = 1;
  master.connect(duck);
  const eq = createMasterEq(ctx, duck, {
    lowDb: options.eqLow ?? 0,
    midDb: options.eqMid ?? 0,
    highDb: options.eqHigh ?? 0,
  });
  const limiter = connectMasterLimiter(ctx, eq.high);
  let streamDest: MediaStreamAudioDestinationNode | undefined;
  if (options.mediaStream) {
    streamDest = (ctx as AudioContext).createMediaStreamDestination();
    limiter.connect(streamDest);
  }
  const bus: MasterBus = { master, duck, eq, limiter };
  if (streamDest) {
    bus.streamDest = streamDest;
  }
  return bus;
}

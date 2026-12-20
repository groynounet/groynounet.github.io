// Tempo et hauteur indépendants (Signalsmith Stretch, licence MIT).
import SignalsmithStretch from '../lib/SignalsmithStretch.mjs';
export async function etirer(buf, vitesse, semis, voix = false) {
  const n = Math.ceil(buf.length / vitesse), ctx = new OfflineAudioContext(2, n, buf.sampleRate), s = await SignalsmithStretch(ctx, { numberOfInputs: 0, numberOfOutputs: 1, outputChannelCount: [2] });
  const L = buf.getChannelData(0), R = buf.numberOfChannels > 1 ? buf.getChannelData(1) : L;
  await s.addBuffers([L.slice(), R.slice()]);
  await s.schedule({ output: 0, active: true, input: 0, rate: vitesse, semitones: semis, formantCompensation: voix && !!semis });
  s.connect(ctx.destination); return ctx.startRendering();
}

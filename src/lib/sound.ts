import { createAudioPlayer, AudioPlayer } from 'expo-audio';
import AsyncStorage from '@react-native-async-storage/async-storage';

/** Original System sounds (generated synthetically, no third-party audio). */
const SOURCES = {
  notify: require('../../assets/sounds/notify.wav'),
  reward: require('../../assets/sounds/reward.wav'),
  levelup: require('../../assets/sounds/levelup.wav'),
  warn: require('../../assets/sounds/warn.wav'),
};
export type SoundName = keyof typeof SOURCES;

const KEY = 'sound-muted';
let muted = false;
AsyncStorage.getItem(KEY).then((v) => {
  muted = v === '1';
}).catch(() => {});

const players: Partial<Record<SoundName, AudioPlayer>> = {};

export function playSound(name: SoundName) {
  if (muted) return;
  try {
    let p = players[name];
    if (!p) {
      p = createAudioPlayer(SOURCES[name]);
      players[name] = p;
    }
    p.seekTo(0);
    p.play();
  } catch {
    // sound is optional; never break the app
  }
}

export const isMuted = () => muted;
export async function setMuted(value: boolean) {
  muted = value;
  await AsyncStorage.setItem(KEY, value ? '1' : '0');
}

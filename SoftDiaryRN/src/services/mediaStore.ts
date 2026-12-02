import * as FileSystem from 'expo-file-system/legacy';
import { Keys } from './storageKeys';
import { newId } from '../models/types';

const root = () => `${FileSystem.documentDirectory}${Keys.mediaDir}/`;

async function ensureRoot() {
  const dir = root();
  const info = await FileSystem.getInfoAsync(dir);
  if (!info.exists) {
    await FileSystem.makeDirectoryAsync(dir, { intermediates: true });
  }
  return dir;
}

export async function mediaUrl(fileName: string): Promise<string> {
  const dir = await ensureRoot();
  return `${dir}${fileName}`;
}

export async function saveImageFromUri(uri: string): Promise<string | null> {
  try {
    const dir = await ensureRoot();
    const name = `img_${newId()}.jpg`;
    const dest = `${dir}${name}`;
    await FileSystem.copyAsync({ from: uri, to: dest });
    return name;
  } catch {
    return null;
  }
}

export async function makeAudioPath(): Promise<{ fileName: string; uri: string }> {
  const dir = await ensureRoot();
  const fileName = `aud_${newId()}.m4a`;
  return { fileName, uri: `${dir}${fileName}` };
}

export async function deleteMedia(fileName?: string | null) {
  if (!fileName) return;
  try {
    const uri = await mediaUrl(fileName);
    await FileSystem.deleteAsync(uri, { idempotent: true });
  } catch {
    // ignore
  }
}

export async function deleteMediaMany(fileNames: string[]) {
  await Promise.all(fileNames.map((n) => deleteMedia(n)));
}

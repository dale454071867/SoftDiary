import AsyncStorage from '@react-native-async-storage/async-storage';
import * as LocalAuthentication from 'expo-local-authentication';
import * as Crypto from 'expo-crypto';
import { Keys } from './storageKeys';

async function hashPin(pin: string) {
  return Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, pin);
}

export async function loadLockState() {
  const [enabled, biometrics, pinHash] = await Promise.all([
    AsyncStorage.getItem(Keys.lockEnabled),
    AsyncStorage.getItem(Keys.lockBiometrics),
    AsyncStorage.getItem(Keys.pinHash),
  ]);
  const isLockEnabled = enabled === '1' || enabled === 'true';
  return {
    isLockEnabled,
    biometricsEnabled: biometrics === '1' || biometrics === 'true',
    hasPIN: !!pinHash,
    isUnlocked: !isLockEnabled,
    pinHash,
  };
}

export async function setPIN(pin: string) {
  const pinHash = await hashPin(pin);
  await AsyncStorage.multiSet([
    [Keys.pinHash, pinHash],
    [Keys.lockEnabled, '1'],
  ]);
  return pinHash;
}

export async function clearPIN() {
  await AsyncStorage.multiRemove([
    Keys.pinHash,
    Keys.lockEnabled,
    Keys.lockBiometrics,
  ]);
}

export async function setLockEnabled(enabled: boolean) {
  await AsyncStorage.setItem(Keys.lockEnabled, enabled ? '1' : '0');
}

export async function setBiometricsEnabled(enabled: boolean) {
  await AsyncStorage.setItem(Keys.lockBiometrics, enabled ? '1' : '0');
}

export async function verifyPIN(pin: string, pinHash: string | null) {
  if (!pinHash) return false;
  return (await hashPin(pin)) === pinHash;
}

export async function canUseBiometrics() {
  const has = await LocalAuthentication.hasHardwareAsync();
  const enrolled = await LocalAuthentication.isEnrolledAsync();
  return has && enrolled;
}

export async function biometryLabel() {
  const types = await LocalAuthentication.supportedAuthenticationTypesAsync();
  if (types.includes(LocalAuthentication.AuthenticationType.FACIAL_RECOGNITION)) {
    return 'Face ID';
  }
  if (types.includes(LocalAuthentication.AuthenticationType.FINGERPRINT)) {
    return 'Touch ID';
  }
  return 'Biometrics';
}

export async function unlockWithBiometrics() {
  const result = await LocalAuthentication.authenticateAsync({
    promptMessage: 'Unlock SoftDiary',
    cancelLabel: 'Cancel',
    disableDeviceFallback: true,
  });
  return result.success;
}

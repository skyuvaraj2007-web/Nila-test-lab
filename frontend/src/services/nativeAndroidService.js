/**
 * Native Android Bridge Service for Capacitor.
 * Gracefully no-ops on standard web browsers so website behavior stays untouched.
 */

import { Capacitor } from '@capacitor/core';
import { App as CapApp } from '@capacitor/app';
import { StatusBar, Style } from '@capacitor/status-bar';
import { Keyboard } from '@capacitor/keyboard';
import { Network } from '@capacitor/network';
import { Filesystem, Directory } from '@capacitor/filesystem';
import { Share } from '@capacitor/share';
import { SplashScreen } from '@capacitor/splash-screen';

export function isNativeAndroid() {
  try {
    return Capacitor.isNativePlatform() && Capacitor.getPlatform() === 'android';
  } catch {
    return false;
  }
}

export async function getNativeAppInfo() {
  if (!isNativeAndroid()) {
    return {
      platform: 'web',
      name: 'Nila TestLab',
      id: 'com.nilatestlab.app',
      version: '2.4.0',
      build: 'web',
    };
  }
  try {
    const info = await CapApp.getInfo();
    return { platform: 'android', ...info };
  } catch {
    return {
      platform: 'android',
      name: 'Nila TestLab',
      id: 'com.nilatestlab.app',
      version: '1.0.0',
      build: '1',
    };
  }
}

export async function syncAndroidStatusBar(theme = 'light') {
  if (!isNativeAndroid()) return;
  try {
    const isDark = theme === 'dark';
    await StatusBar.setStyle({ style: isDark ? Style.Dark : Style.Light });
    await StatusBar.setBackgroundColor({ color: isDark ? '#06070B' : '#07132E' });
  } catch {
    // Ignore on unsupported devices
  }
}

export async function hideNativeSplashSafely() {
  if (!isNativeAndroid()) return;
  try {
    await SplashScreen.hide();
  } catch {
    // Ignore if already hidden
  }
}

function blobToBase64(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const result = String(reader.result || '');
      const commaIdx = result.indexOf(',');
      resolve(commaIdx >= 0 ? result.slice(commaIdx + 1) : result);
    };
    reader.onerror = () => reject(new Error('Failed to encode export file for Android storage.'));
    reader.readAsDataURL(blob);
  });
}

/**
 * Saves an exported PDF/DOCX/XLSX Blob into Android Cache and opens the native Share/Save sheet.
 */
export async function saveAndShareBlobNative(blob, filename) {
  const safeName = String(filename || 'NilaTestLab_Report').replace(/[^a-zA-Z0-9._-]/g, '_');
  const base64Data = await blobToBase64(blob);

  const written = await Filesystem.writeFile({
    path: `exports/${safeName}`,
    data: base64Data,
    directory: Directory.Cache,
    recursive: true,
  });

  await Share.share({
    title: safeName,
    text: `Nila TestLab Report: ${safeName}`,
    url: written.uri,
    dialogTitle: 'Save or Share Nila TestLab Report',
  });

  return written.uri;
}

/**
 * Registers Android hardware back button, keyboard resize classes, and network listener.
 * Returns a cleanup function.
 */
export function registerAndroidListeners({
  onBackPress,
  onNetworkChange,
}) {
  if (!isNativeAndroid()) {
    return () => {};
  }

  const handles = [];

  CapApp.addListener('backButton', ({ canGoBack }) => {
    if (typeof onBackPress === 'function') {
      onBackPress(canGoBack);
    }
  }).then((h) => handles.push(h)).catch(() => {});

  Keyboard.addListener('keyboardWillShow', () => {
    document.body.classList.add('nila-keyboard-open');
  }).then((h) => handles.push(h)).catch(() => {});

  Keyboard.addListener('keyboardWillHide', () => {
    document.body.classList.remove('nila-keyboard-open');
  }).then((h) => handles.push(h)).catch(() => {});

  Network.getStatus()
    .then((status) => {
      if (typeof onNetworkChange === 'function') onNetworkChange(status);
    })
    .catch(() => {});

  Network.addListener('networkStatusChange', (status) => {
    if (typeof onNetworkChange === 'function') onNetworkChange(status);
  }).then((h) => handles.push(h)).catch(() => {});

  return () => {
    handles.forEach((h) => {
      try {
        h.remove();
      } catch {
        // Ignore cleanup errors
      }
    });
  };
}

export async function exitAndroidApp() {
  if (!isNativeAndroid()) return;
  try {
    await CapApp.exitApp();
  } catch {
    // Ignore
  }
}

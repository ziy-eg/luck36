import React, { useEffect } from 'react';
import { StatusBar } from 'react-native';
import { I18nextProvider } from 'react-i18next';
import i18n from './src/i18n/config';
import GameScreen from './src/app/index';

export default function App() {
  return (
    <I18nextProvider i18n={i18n}>
      <StatusBar barStyle="light-content" backgroundColor="#1a1a2e" />
      <GameScreen />
    </I18nextProvider>
  );
}

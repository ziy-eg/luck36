import React from 'react';
import { StatusBar } from 'react-native';
import GameScreen from './app/game';

export default function App() {
  return (
    <>
      <StatusBar barStyle="light-content" backgroundColor="#1a1a2e" />
      <GameScreen />
    </>
  );
}

import React from 'react';
import { AuthProvider } from '../contexts/AuthContext';
import Index from './index';

export default function RootLayout() {
  return (
    <AuthProvider>
      <Index />
    </AuthProvider>
  );
}

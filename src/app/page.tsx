'use client';

import React from 'react';
import { useAuth } from '@/components/AuthProvider';
import { LoginModal } from '@/components/LoginModal';
import { Navigation } from '@/components/Navigation';
import { BottomNav } from '@/components/BottomNav';
import { HomeScreen } from '@/components/HomeScreen';
import { AddExpenseScreen } from '@/components/AddExpenseScreen';
import { AddMoneyInScreen } from '@/components/AddMoneyInScreen';
import { FabricScreen } from '@/components/FabricScreen';
import { ProductionScreen } from '@/components/ProductionScreen';
import { SaleScreen } from '@/components/SaleScreen';
import { PartnerAccountScreen } from '@/components/PartnerAccountScreen';
import { StockScreen } from '@/components/StockScreen';
import { ReportsScreen } from '@/components/ReportsScreen';
import { OfficePcScreen } from '@/components/OfficePcScreen';

export default function Home() {
  const { currentUser, activeScreen, setActiveScreen } = useAuth();

  if (!currentUser) {
    return <LoginModal />;
  }

  const renderScreen = () => {
    switch (activeScreen) {
      case 'home':
        return <HomeScreen />;
      case 'expense':
        return <AddExpenseScreen />;
      case 'money_in':
        return <AddMoneyInScreen />;
      case 'fabric':
        return <FabricScreen />;
      case 'production':
        return <ProductionScreen />;
      case 'sale':
        return <SaleScreen />;
      case 'partners':
        return <PartnerAccountScreen />;
      case 'stock':
        return <StockScreen />;
      case 'reports':
        return <ReportsScreen />;
      case 'office_pc':
        return <OfficePcScreen />;
      default:
        return <HomeScreen />;
    }
  };

  return (
    <main className="min-h-screen bg-gray-50 text-gray-900 pb-20 md:pb-10 font-sans">
      <Navigation />
      <div className="max-w-7xl mx-auto px-4 py-4">{renderScreen()}</div>
      <BottomNav />
    </main>
  );
}

import React, { useState } from 'react';
import { Kiosk } from './pages/Kiosk';
import { OrdersHistory } from './pages/OrdersHistory';
import './styles/main.css';

type View = 'kiosk' | 'orders';

export default function App() {
  const [view, setView] = useState<View>('kiosk');

  return (
    <>
      {view === 'kiosk' ? (
        <Kiosk onViewOrders={() => setView('orders')} />
      ) : (
        <OrdersHistory onBack={() => setView('kiosk')} />
      )}
    </>
  );
}
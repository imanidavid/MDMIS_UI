import { Suspense, lazy } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthScreen } from './screens/AuthScreen';
import { CommandDashboard } from './screens/CommandDashboard';
import { MineralMap } from './screens/MineralMap';
import { ChainOfCustody } from './screens/ChainOfCustody';
import { ComplianceCenter } from './screens/ComplianceCenter';
import { FieldApp } from './screens/FieldApp';

/* Lazy-load 3D bundle — never blocks first paint */
const SubsurfaceExplorer = lazy(() =>
  import('./screens/SubsurfaceExplorer').then(m => ({ default: m.SubsurfaceExplorer }))
);

function ExplorerFallback() {
  return (
    <div style={{
      height: '100dvh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: 'var(--bg-base)',
      flexDirection: 'column',
      gap: '16px',
      color: 'var(--ink-muted)',
      fontFamily: 'var(--font-mono)',
      fontSize: '13px',
    }}>
      <div style={{
        width: 20, height: 20,
        border: '2px solid var(--bg-edge)',
        borderTopColor: 'var(--accent-primary)',
        borderRadius: '50%',
        animation: 'spin 0.7s linear infinite',
      }} />
      Loading 3D engine…
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/auth"       element={<AuthScreen />} />
        <Route path="/"           element={<CommandDashboard />} />
        <Route path="/explorer"   element={
          <Suspense fallback={<ExplorerFallback />}>
            <SubsurfaceExplorer />
          </Suspense>
        } />
        <Route path="/map"        element={<MineralMap />} />
        <Route path="/custody"    element={<ChainOfCustody />} />
        <Route path="/compliance" element={<ComplianceCenter />} />
        <Route path="/field"      element={<FieldApp />} />
      </Routes>
    </BrowserRouter>
  );
}

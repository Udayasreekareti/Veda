import { Routes, Route } from 'react-router-dom';
import Dashboard from './pages/dashboard';
import Login from './components/common/login';
import { useContext, useEffect, useState } from 'react';
import RootContext from './components/config/rootcontext';
import NavBar from './components/navbar';
import RegisterForm from './components/common/signup';
import Toast from './components/common/toast';
import PoojaItems from './pages/poojaitems';
import Staff from './pages/staff';
import Reports from './pages/reports';
import ProtectedRoute from './components/common/protectedroute';
import { Sidebar } from './components/common/sidebar';
import Zones from './pages/zones';
import Clusters from './pages/clusters';
import Dashboard1 from './components/dashboard1';
import Dashboard2 from './components/dashboard2';

function App() {
  const context = useContext(RootContext);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [rootContext, setRootContext] = useState({ ...context, sidebarOpen });

  useEffect(() => {
    setRootContext(prev => ({ ...prev, sidebarOpen }));
  }, [sidebarOpen]);

  return (
    <RootContext.Provider value={{ rootContext, setRootContext, sidebarOpen, setSidebarOpen }}>
      <div className="bg-white min-h-screen flex">
        <NavBar />
        {rootContext.authenticated && <Sidebar />}
        <div
  className={`transition-all duration-300 flex-1`}
  style={{ marginLeft: window.innerWidth >= 640 ? (sidebarOpen ? '11rem' : '4rem') : '0' }}
>

          <Routes>
            {/* public routes */}
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<RegisterForm />} />

            {/* protected routes */}
            <Route path="/" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
            <Route path="/dashboard1" element={<ProtectedRoute><Dashboard1 /></ProtectedRoute>} />
            <Route path="/dashboard2" element={<ProtectedRoute><Dashboard2 /></ProtectedRoute>} />
            <Route path="/pooja-items" element={<ProtectedRoute><PoojaItems /></ProtectedRoute>} />
            <Route path="/staff" element={<ProtectedRoute><Staff /></ProtectedRoute>} />
            <Route path="/reports" element={<ProtectedRoute><Reports /></ProtectedRoute>} />
            <Route path="/clusters" element={<ProtectedRoute><Clusters /></ProtectedRoute>} />

            {/* Zones with nested routes */}
            <Route path="/zones" element={<ProtectedRoute><Zones /></ProtectedRoute>} />
            <Route path="/zones/add*" element={<ProtectedRoute><Zones mode="create" /></ProtectedRoute>} />
            <Route path="/zones/edit/:id" element={<ProtectedRoute><Zones mode="edit" /></ProtectedRoute>} />
            <Route path="/zones/details/:id" element={<ProtectedRoute><Zones mode="details" /></ProtectedRoute>} />
          </Routes>
        </div>
      </div>
      <Toast />
    </RootContext.Provider>
  );
}

export default App;

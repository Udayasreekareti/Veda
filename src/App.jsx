import { Routes, Route } from 'react-router-dom';
import Dashboard from './pages/dashboard';
import Login from './components/common/login';
import { useContext, useState } from 'react';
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


function App() {
  const context = useContext(RootContext);
  const [rootContext, setRootContext] = useState(context);

  return (
    <RootContext.Provider value={{ rootContext, setRootContext }}>
      <div className="bg-white min-h-screen">
        <NavBar />
        {rootContext.authenticated && <Sidebar />}
        <Routes className={"ml-10"}>
          {/* Public Routes */}
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<RegisterForm />} />
          {/* Protected Routes */}

          <Route
            path="/"
            element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/pooja-items"
            element={
              <ProtectedRoute>
                <PoojaItems />
              </ProtectedRoute>
            }
          />
          <Route
            path="/staff"
            element={
              <ProtectedRoute>
                <Staff />
              </ProtectedRoute>
            }
          />
          <Route
            path="/reports"
            element={
              <ProtectedRoute>
                <Reports />
              </ProtectedRoute>
            }
          />
          <Route
            path="/clusters"
            element={
              <ProtectedRoute>
                <Clusters />
              </ProtectedRoute>
            }
          />
          <Route
            path="/zones"
            element={
              <ProtectedRoute>
                <Zones />
              </ProtectedRoute>
            }
          />
        </Routes>
      </div>
      <Toast />
    </RootContext.Provider>
  );
}

export default App;

// components/common/ProtectedRoute.jsx
import { Navigate } from 'react-router-dom';
import { useContext } from 'react';
import RootContext from '../config/rootcontext';

const ProtectedRoute = ({ children }) => {
  const { rootContext } = useContext(RootContext);

  // if (!rootContext?.authenticated) {
  //   return <Navigate to="/login" replace />;
  // }

  return children;
};

export default ProtectedRoute;

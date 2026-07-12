import { Navigate, Route, Routes } from "react-router-dom";
import { useAuth } from "./context/AuthContext";
import { SocketProvider } from "./context/SocketContext";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Chat from "./pages/Chat";

const PrivateRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-mist-50 dark:bg-ink-950">
        <div className="flex gap-1">
          <span className="w-2 h-2 rounded-full bg-signal-500 animate-wave1" />
          <span className="w-2 h-2 rounded-full bg-signal-500 animate-wave2" />
          <span className="w-2 h-2 rounded-full bg-signal-500 animate-wave3" />
        </div>
      </div>
    );
  }
  return user ? children : <Navigate to="/login" replace />;
};

const PublicRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return null;
  return user ? <Navigate to="/" replace /> : children;
};

function App() {
  return (
    <Routes>
      <Route
        path="/login"
        element={
          <PublicRoute>
            <Login />
          </PublicRoute>
        }
      />
      <Route
        path="/register"
        element={
          <PublicRoute>
            <Register />
          </PublicRoute>
        }
      />
      <Route
        path="/"
        element={
          <PrivateRoute>
            <SocketProvider>
              <Chat />
            </SocketProvider>
          </PrivateRoute>
        }
      />
    </Routes>
  );
}

export default App;

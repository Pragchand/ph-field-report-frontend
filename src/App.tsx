import { BrowserRouter as Router, Routes, Route } from "react-router";
import Dashboard from "./pages/Dashboard";
import EmpDashboard from "./pages/employees/Dashboard";
import Login from "./pages/auth/Login";
import ProtectedRoute from "./ProtectedRoute";


export default function App() {
	return (
		<>
			<Router>
				<Routes>
					{/* <Route index path="/dashboard" element={<Dashboard />} /> */}
					<Route index path="/employees/dashboard" element={<EmpDashboard />} />
					<Route path="/" element={<Login onLogin={() => {}} />} />
          <Route path="/dashboard" element={
            <ProtectedRoute isLoggedIn={false}>
              <Dashboard />
            </ProtectedRoute>
          } />
				</Routes>
			</Router>
		</>
	);
}
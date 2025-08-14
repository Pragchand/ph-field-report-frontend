import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Dashboard from "./pages/Dashboard";
import Login from "./pages/auth/Login";
import ProtectedRoute from "./ProtectedRoute";
import AdminUsers from "./pages/admin/Users"
import AdminAddUsers from "./pages/admin/AddUser"
import ManagerUsers from "./pages/manager/Users"
import EmployeeUsers from "./pages/employee/Users"


export default function App() {
	return (
		<>
			<Router>
				<Routes>
					{/* <Route index path="/dashboard" element={<Dashboard />} /> */}
					<Route path="/" element={<Login/>} />
					<Route path="/dashboard" element={
						<ProtectedRoute>
							<Dashboard />
						</ProtectedRoute>
					} />
					<Route path="/admin/users" element={
						<ProtectedRoute>
							<AdminUsers />
						</ProtectedRoute>
					} />
					<Route path="/admin/add-user" element={
						<ProtectedRoute>
							<AdminAddUsers />
						</ProtectedRoute>
					} />
					<Route path="/manager/users" element={
						<ProtectedRoute>
							<ManagerUsers />
						</ProtectedRoute>
					} />
					<Route path="/employee/users" element={
						<ProtectedRoute>
							<EmployeeUsers />
						</ProtectedRoute>
					} />
				</Routes>
			</Router>
		</>
	);
}
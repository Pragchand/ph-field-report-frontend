import { Navigate } from "react-router-dom";
import { jwtDecode } from "jwt-decode";
import {
	ADMIN_TOKEN_KEY,
	MANAGER_TOKEN_KEY,
	EMPLOYEE_TOKEN_KEY,
	VOLUNTEER_TOKEN_KEY
} from "../constants/storageKeys";

type Props = {
	children: React.ReactNode;
	userType: "admin" | "manager" | "employee" | "volunteer";
};

type TokenPayload = {
	exp: number;
	role?: string;
};

const ProtectedRoute = ({ children, userType }: Props) => {
	const tokenKey = {
		admin: ADMIN_TOKEN_KEY,
		manager: MANAGER_TOKEN_KEY,
		employee: EMPLOYEE_TOKEN_KEY,
		volunteer: VOLUNTEER_TOKEN_KEY
	}[userType];

	const loginRoute = {
		admin: "/",
		manager: "/",
		employee: "/",
		volunteer: "/"
	}[userType];

	const token = localStorage.getItem(tokenKey);

	if (!token) {
		return <Navigate to={loginRoute} replace />;
	}

	try {
		const decoded: TokenPayload = jwtDecode(token);
		const currentTime = Date.now() / 1000;

		if (decoded.exp < currentTime) {
			localStorage.removeItem(tokenKey);
			return <Navigate to={loginRoute} replace />;
		}

		return <>{children}</>;
	} catch {
		localStorage.removeItem(tokenKey);
		return <Navigate to={loginRoute} replace />;
	}
};

export default ProtectedRoute;
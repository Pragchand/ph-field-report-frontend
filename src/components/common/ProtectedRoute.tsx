import type { PropsWithChildren } from "react";
import { Navigate } from "react-router-dom";
import { jwtDecode } from "jwt-decode";
import { AUTH_TOKEN_KEY } from "../../constants/storageKeys";

type TokenPayload = {
	exp: number;
	sub?: string;
	role?: string;
	email?: string;
	name?: string;
};

function readToken(): string | null {
	const current = localStorage.getItem(AUTH_TOKEN_KEY);
	if (current) return current;

	return null;
}

interface ProtectedRouteProps extends PropsWithChildren {
	requiredRole?: string;
}

export default function ProtectedRoute({
	children,
	requiredRole,
}: ProtectedRouteProps) {
	const token = readToken();
	if (!token) {
		localStorage.clear();
		return <Navigate to="/" replace />;
	}

	try {
		const decoded = jwtDecode<TokenPayload>(token);
		const now = Math.floor(Date.now() / 1000);

		if (!decoded?.exp || decoded.exp < now) {
			localStorage.clear();
			return <Navigate to="/" replace />;
		}

		if (
			requiredRole &&
			decoded.role?.toLowerCase() !== requiredRole.toLowerCase()
		) {
			return <Navigate to="/dashboard" replace />;
		}

		return <>{children}</>;
	} catch {
		localStorage.clear();
		return <Navigate to="/" replace />;
	}
}

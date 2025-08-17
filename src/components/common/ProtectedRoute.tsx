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

export default function ProtectedRoute({ children }: PropsWithChildren) {
	const token = readToken();
	if (!token) return <Navigate to="/" replace />;

	try {
		const decoded = jwtDecode<TokenPayload>(token);
		const now = Math.floor(Date.now() / 1000);

		if (!decoded?.exp || decoded.exp < now) {
			localStorage.removeItem(AUTH_TOKEN_KEY);
			return <Navigate to="/" replace />;
		}

		return <>{children}</>;
	} catch {
		localStorage.removeItem(AUTH_TOKEN_KEY);
		return <Navigate to="/" replace />;
	}
}

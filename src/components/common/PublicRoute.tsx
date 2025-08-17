import type { PropsWithChildren } from "react";
import { Navigate } from "react-router-dom";
import { jwtDecode } from "jwt-decode";
import { AUTH_TOKEN_KEY, AUTH_USER_KEY } from "../../constants/storageKeys";

type TokenPayload = {
	exp: number;
	sub?: string;
	role?: string;
	email?: string;
	name?: string;
};

export default function PublicRoute({ children }: PropsWithChildren) {
	const token = localStorage.getItem(AUTH_TOKEN_KEY);
	const role = localStorage.getItem(AUTH_USER_KEY);

	if (token && role) {
		try {
			const decoded = jwtDecode<TokenPayload>(token);
			const now = Math.floor(Date.now() / 1000);

			if (decoded?.exp && decoded.exp > now) {
				return <Navigate to="/dashboard" replace />;
			} else {
				localStorage.removeItem(AUTH_TOKEN_KEY);
				localStorage.removeItem(AUTH_USER_KEY);
			}
		} catch {
			localStorage.removeItem(AUTH_TOKEN_KEY);
			localStorage.removeItem(AUTH_USER_KEY);
		}
	}

	return <>{children}</>;
}

import { useState, type FC, type PropsWithChildren } from "react";
import { AuthContext } from "./AuthContext";

const USERNAME_KEY = "username";
const TOKEN_KEY = "token";

export const AuthProvider: FC<PropsWithChildren> = ({ children }) => {
	const [username, setUsername] = useState<string | null>(localStorage.getItem(USERNAME_KEY));
	const [token, setToken] = useState<string | null>(localStorage.getItem(TOKEN_KEY));
	const isAuthenticated = !!token;

	const login = (username: string, token: string) => {
		console.log("inside auth")
		setUsername(username);
		setToken(token);
		localStorage.setItem(USERNAME_KEY, username);
		localStorage.setItem(TOKEN_KEY, token);
	};

	const logout = () => {
		setUsername(null);
		setToken(null);
		localStorage.removeItem(USERNAME_KEY);
		localStorage.removeItem(TOKEN_KEY);
	};

	return (
		<AuthContext.Provider value={{ username, token, isAuthenticated, login, logout }}>
			{children}
		</AuthContext.Provider>
	);
};

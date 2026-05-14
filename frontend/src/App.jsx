import React, { useState, useEffect } from "react";
import "./App.css";
import AdminLogin from "./pages/AdminLogin";
import AdminDashboard from "./pages/AdminDashboard";
import CustomerManagement from "./pages/CustomerManagement";
import AccountManagement from "./pages/AccountManagement";
import TransactionMonitoring from "./pages/TransactionMonitoring";
import LoanApprovalSystem from "./pages/LoanApprovalSystem";
import { BrowserRouter, Routes, Route, useLocation, useNavigate } from "react-router-dom";
import { AuthProvider } from "./context/Auth/AuthProvider";
import { useAuth } from "./context/Auth/AuthContext";

function AppShell() {
	const [adminUser, setAdminUser] = useState(null);
	const { isAuthenticated, logout, username } = useAuth();
	const location = useLocation();
	const navigate = useNavigate();
	const currentPage = location.pathname.replace("/", "") || "dashboard";

	const handleLoginSuccess = (token) => {
		setAdminUser(token);
	};

	const handleLogout = (reason = "Admin logged out") => {
		setAdminUser(null);
		logout();
		alert(reason);
		navigate("/dashboard", { replace: true });
	};

	useEffect(() => {
		if (isAuthenticated && location.pathname === "/") {
			navigate("/dashboard", { replace: true });
		}
	}, [isAuthenticated, location.pathname, navigate]);

	// If not logged in, show login page
	if (!isAuthenticated) {
		return <AdminLogin onLoginSuccess={handleLoginSuccess} />;
	}

	return (
		<div className="app">
				<nav className="navbar">
					<div className="navbar-brand">
						<h1>🏦 Bank Admin Panel</h1>
						<p className="admin-info">
							Logged in as: <strong>{username}</strong> ({username})
						</p>
					</div>
					<ul className="nav-menu">
						<li>
							<button
								className={currentPage === "dashboard" ? "active" : ""}
								onClick={() => navigate("/dashboard")}
							>
								📊 Dashboard
							</button>
						</li>
						<li>
							<button
								className={currentPage === "customers" ? "active" : ""}
								onClick={() => navigate("/customers")}
							>
								👥 Customers
							</button>
						</li>
						<li>
							<button
								className={currentPage === "accounts" ? "active" : ""}
								onClick={() => navigate("/accounts")}
							>
								💳 Accounts
							</button>
						</li>
						<li>
							<button
								className={currentPage === "transactions" ? "active" : ""}
								onClick={() => navigate("/transactions")}
							>
								💸 Transactions
							</button>
						</li>
						<li>
							<button
								className={currentPage === "loans" ? "active" : ""}
								onClick={() => navigate("/loans")}
							>
								📋 Loan Approvals
							</button>
						</li>
						<li>
							<button
								className="btn-logout"
								onClick={() => handleLogout("Admin logged out")}
								title="Logout (or auto-logout after 30 mins inactivity)"
							>
								🚪 Logout
							</button>
						</li>
					</ul>
				</nav>

				<main className="main-content">
					<Routes>
						<Route path="/dashboard" element={<AdminDashboard />} />
						<Route path="/customers" element={<CustomerManagement />} />
						<Route path="/accounts" element={<AccountManagement />} />
						<Route path="/transactions" element={<TransactionMonitoring />} />
						<Route path="/loans" element={<LoanApprovalSystem />} />
					</Routes>
				</main>

				<footer className="footer">
					<p>
						&copy; 2026 Bank Management System - Admin Panel. All rights reserved.
					</p>
				</footer>
		</div>
	);
}

function App() {
	return (
		<BrowserRouter>
			<AppShell />
		</BrowserRouter>
	);
}

export default App;

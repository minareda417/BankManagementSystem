import React, { useState, useEffect } from "react";
import "./App.css";
import AdminLogin from "./pages/AdminLogin";
import AdminDashboard from "./pages/AdminDashboard";
import CustomerManagement from "./pages/CustomerManagement";
import AccountManagement from "./pages/AccountManagement";
import TransactionMonitoring from "./pages/TransactionMonitoring";
import LoanApprovalSystem from "./pages/LoanApprovalSystem";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./context/Auth/AuthProvider";
import { useAuth } from "./context/Auth/AuthContext";

function App() {
	const [currentPage, setCurrentPage] = useState("dashboard");
	const [adminUser, setAdminUser] = useState(null);
	const { isAuthenticated, logout, username } = useAuth();

	const handleLoginSuccess = (token) => {
		setAdminUser(token);
	};

	const handleLogout = (reason = "Admin logged out") => {
		setAdminUser(null);
		setCurrentPage("dashboard");
    logout()
		alert(reason);
	};

	// If not logged in, show login page
	if (!isAuthenticated) {
		return <AdminLogin onLoginSuccess={handleLoginSuccess} />;
	}

	const renderPage = () => {
		switch (currentPage) {
			case "dashboard":
				return <AdminDashboard />;
			case "customers":
				return <CustomerManagement />;
			case "accounts":
				return <AccountManagement />;
			case "transactions":
				return <TransactionMonitoring />;
			case "loans":
				return <LoanApprovalSystem />;
			default:
				return <AdminDashboard />;
		}
	};

	return (
		<BrowserRouter>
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
								onClick={() => setCurrentPage("dashboard")}
							>
								📊 Dashboard
							</button>
						</li>
						<li>
							<button
								className={currentPage === "customers" ? "active" : ""}
								onClick={() => setCurrentPage("customers")}
							>
								👥 Customers
							</button>
						</li>
						<li>
							<button
								className={currentPage === "accounts" ? "active" : ""}
								onClick={() => setCurrentPage("accounts")}
							>
								💳 Accounts
							</button>
						</li>
						<li>
							<button
								className={currentPage === "transactions" ? "active" : ""}
								onClick={() => setCurrentPage("transactions")}
							>
								💸 Transactions
							</button>
						</li>
						<li>
							<button
								className={currentPage === "loans" ? "active" : ""}
								onClick={() => setCurrentPage("loans")}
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

				<Routes>
					<Route path="/dashboard" element={<AdminDashboard />} />
					<Route path="/customers" element={<CustomerManagement />} />
					<Route path="/accounts" element={<AccountManagement />} />
					<Route path="/transactions" element={<TransactionMonitoring />} />
					<Route path="/loans" element={<LoanApprovalSystem />} />
				</Routes>

				<main className="main-content">{renderPage()}</main>

				<footer className="footer">
					<p>
						&copy; 2026 Bank Management System - Admin Panel. All rights reserved. |
						Session: 30 min timeout
					</p>
				</footer>
			</div>
		</BrowserRouter>
	);
}

export default App;

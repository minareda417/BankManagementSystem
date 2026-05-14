import React, { useState, useEffect } from "react";
import { useApiService } from "../services/apiService";

function LoanApprovalSystem() {
	const apiService = useApiService();
	const [loans, setLoans] = useState([]);
	const [loanPayments, setLoanPayments] = useState({});
	const [customers, setCustomers] = useState([]);
	const [loanTypes, setLoanTypes] = useState([]);
	const [accounts, setAccounts] = useState([]);
	const [loading, setLoading] = useState(true);
	const [expandedLoanId, setExpandedLoanId] = useState(null);
	const [statusFilter, setStatusFilter] = useState("Active");
	const [showLoanForm, setShowLoanForm] = useState(false);
	const [searchPhase, setSearchPhase] = useState(false);
	const [searchQuery, setSearchQuery] = useState("");
	const [searchResults, setSearchResults] = useState([]);
	const [selectedCustomer, setSelectedCustomer] = useState(null);
	const [expandedPaymentForm, setExpandedPaymentForm] = useState(null);
	const [loanForm, setLoanForm] = useState({
		customerId: "",
		loanTypeId: "",
		principalAmount: "",
		originationDate: new Date().toISOString().split("T")[0],
	});
	const [paymentForm, setPaymentForm] = useState({
		totalAmountPaid: "",
		principalPortion: "",
		interestPortion: "",
		lateFeeAssessed: false,
		lateFeeAmount: "0",
		paymentDate: new Date().toISOString().split("T")[0],
	});
	const [errorMessage, setErrorMessage] = useState("");
	const [successMessage, setSuccessMessage] = useState("");

	useEffect(() => {
		loadData();
	}, []);

	const loadData = async () => {
		try {
			const [loansRes, customersRes, typesRes, accRes] = await Promise.all([
				apiService.getAllLoans(),
				apiService.getCustomers(),
				apiService.getAllLoanTypes(),
				apiService.getAllAccounts(),
			]);

			setLoans(loansRes);
			setCustomers(customersRes);
			setLoanTypes(typesRes);
			setAccounts(accRes);

			const paymentsMap = {};
			for (const loan of loansRes) {
				try {
					const paymentsRes = await apiService.getLoanPayments(loan.loanId);
					paymentsMap[loan.loanId] = paymentsRes;
				} catch (error) {
					paymentsMap[loan.loanId] = [];
				}
			}
			setLoanPayments(paymentsMap);
		} catch (error) {
			console.error("Error loading data:", error);
		} finally {
			setLoading(false);
		}
	};

	const handleSearchCustomer = async (e) => {
		e.preventDefault();
		setErrorMessage("");
		setSearchResults([]);

		if (!searchQuery.trim()) {
			setErrorMessage("Please enter a search value");
			return;
		}

		try {
			// Convert query to lowercase for case-insensitive search
			const query = searchQuery.toLowerCase().trim();

			// Filter the local customers array instead of making an API call
			const results = customers.filter((customer) => {
				const fieldValue = customer["nationalId"]
					? String(customer["nationalId"]).toLowerCase()
					: "";
				return fieldValue.includes(query);
			});

			if (results.length > 0) {
				setSearchResults(results);
			} else {
				setErrorMessage("No customers found. You can create a new customer record.");
			}
			// const response = await apiService.searchCustomers(searchQuery, "nationalId");
			// if (response.data && response.data.length > 0) {
			//   setSearchResults(response.data);
			// } else {
			//   setErrorMessage('No customers found. You can create a new customer record first.');
			// }
		} catch (error) {
			setErrorMessage("Error searching customers: " + error.message);
		}
	};

	const handleSelectCustomer = (customer) => {
		setSelectedCustomer(customer);
		setLoanForm((prev) => ({
			...prev,
			customerId: customer.customerId,
		}));
		setSearchResults([]);
		setSearchPhase(false);
	};

	const getCustomerName = (customerId) => {
		const customer = customers.find((c) => c.customerId === customerId);
		return customer ? customer.name : "Unknown";
	};

	const getLoanTypeName = (typeId) => {
		const type = loanTypes.find((t) => t.loanTypeId === typeId);
		return type ? type.name : "Unknown";
	};

	const handleLoanFormChange = (e) => {
		const { name, value } = e.target;
		setLoanForm((prev) => ({
			...prev,
			[name]: value,
		}));
	};

	const handlePaymentFormChange = (e) => {
		const { name, value, type, checked } = e.target;
		setPaymentForm((prev) => ({
			...prev,
			[name]: type === "checkbox" ? checked : value,
		}));
	};

	const calculateMaturityDate = (originationDate, typeId) => {
		const loanType = loanTypes.find((t) => t.loanTypeId === parseInt(typeId));
		if (!loanType) return "";

		const origin = new Date(originationDate);
		origin.setMonth(origin.getMonth() + loanType.durationInMonths);
		return origin.toISOString().split("T")[0];
	};

	const handleSubmitLoan = async (e) => {
		e.preventDefault();
		setErrorMessage("");
		setSuccessMessage("");

		if (!loanForm.customerId || !loanForm.loanTypeId || !loanForm.principalAmount) {
			setErrorMessage("All fields are required");
			return;
		}

		try {
			const maturityDate = calculateMaturityDate(
				loanForm.originationDate,
				loanForm.loanTypeId,
			);
			const loanData = {
				...loanForm,
				customerId: parseInt(loanForm.customerId),
				loanTypeId: parseInt(loanForm.loanTypeId),
				principalAmount: parseFloat(loanForm.principalAmount),
				currentBalance: parseFloat(loanForm.principalAmount),
				maturityDate,
			};

			const result = await apiService.createLoan(loanData);
			setSuccessMessage(
				`Loan #${result.loanId} created with status: Pending Approval`,
			);
			resetLoanForm();
			await loadData();
		} catch (error) {
			setErrorMessage("Error creating loan: " + error.message);
		}
	};

	const handleApproveLoan = async (loanId) => {
		try {
			await apiService.approveLoan(loanId);
			setSuccessMessage(`Loan #${loanId} approved! Funds disbursed to customer account.`);
			await loadData();
		} catch (error) {
			setErrorMessage("Error approving loan: " + error.message);
		}
	};

	const handleRejectLoan = async (loanId) => {
		if (window.confirm("Are you sure you want to reject this loan application?")) {
			try {
				await apiService.rejectLoan(loanId);
				setSuccessMessage("Loan rejected and removed from system.");
				await loadData();
			} catch (error) {
				setErrorMessage("Error rejecting loan: " + error.message);
			}
		}
	};

	const handleRecordPayment = async (loanId, e) => {
		e.preventDefault();
		setErrorMessage("");
		setSuccessMessage("");

		if (
			!paymentForm.totalAmountPaid ||
			!paymentForm.principalPortion ||
			!paymentForm.interestPortion
		) {
			setErrorMessage("All payment fields are required");
			return;
		}

		try {
			const paymentData = {
				loanId,
				totalAmountPaid: parseFloat(paymentForm.totalAmountPaid),
				principalPortion: parseFloat(paymentForm.principalPortion),
				interestPortion: parseFloat(paymentForm.interestPortion),
				lateFeeAssessed: paymentForm.lateFeeAssessed
					? parseFloat(paymentForm.lateFeeAmount)
					: 0,
				paymentDate: paymentForm.paymentDate,
			};

			await apiService.recordLoanPayment(loanId, paymentData);
			setSuccessMessage(
				`Payment recorded successfully${paymentForm.lateFeeAssessed ? ` with late fee of $${paymentForm.lateFeeAmount}` : ""}!`,
			);
			setExpandedPaymentForm(null);
			setPaymentForm({
				totalAmountPaid: "",
				principalPortion: "",
				interestPortion: "",
				lateFeeAssessed: false,
				lateFeeAmount: "0",
				paymentDate: new Date().toISOString().split("T")[0],
			});
			await loadData();
		} catch (error) {
			setErrorMessage("Error recording payment: " + error.message);
		}
	};

	const handleUpdateLoanStatus = async (loanId, newStatus) => {
		try {
			await apiService.updateLoanStatus(loanId, newStatus);
			setSuccessMessage(`Loan status updated to ${newStatus}`);
			await loadData();
		} catch (error) {
			setErrorMessage("Error updating loan status: " + error.message);
		}
	};

	const resetLoanForm = () => {
		setShowLoanForm(false);
		setSearchPhase(false);
		setSelectedCustomer(null);
		setSearchQuery("");
		setSearchResults([]);
		setLoanForm({
			customerId: "",
			loanTypeId: "",
			principalAmount: "",
			originationDate: new Date().toISOString().split("T")[0],
		});
	};

	const toggleExpanded = (loanId) => {
		setExpandedLoanId(expandedLoanId === loanId ? null : loanId);
	};

	const filteredLoans = loans.filter(
		(l) => statusFilter === "all" || l.status === statusFilter,
	);

	const getStatusColor = (status) => {
		switch (status) {
			case "Active":
				return { bg: "#d4edda", color: "#155724", border: "2px solid #27ae60" };
			case "Closed":
				return { bg: "#cfe2ff", color: "#084298", border: "2px solid #0c63e4" };
			case "Defaulted":
				return { bg: "#f8d7da", color: "#721c24", border: "2px solid #e74c3c" };
			case "In Collections":
				return { bg: "#fff3cd", color: "#856404", border: "2px solid #f39c12" };
			case "Pending Approval":
				return { bg: "#fff3cd", color: "#856404", border: "2px solid #f39c12" };
			default:
				return { bg: "#e2e3e5", color: "#383d41", border: "2px solid #999" };
		}
	};

	if (loading) {
		return (
			<div className="card">
				<p>Loading loan system...</p>
			</div>
		);
	}

	const stats = {
		total: loans.length,
		active: loans.filter((l) => l.status === "Active").length,
		closed: loans.filter((l) => l.status === "Closed").length,
		defaulted: loans.filter((l) => l.status === "Defaulted").length,
		collections: loans.filter((l) => l.status === "In Collections").length,
		pendingApproval: loans.filter((l) => l.status === "Pending Approval").length,
		totalOutstanding: loans
			.filter((l) => l.status === "Active")
			.reduce((sum, l) => sum + parseFloat(l.currentBalance), 0),
	};

	return (
		<div>
			{errorMessage && (
				<div
					className="card"
					style={{
						backgroundColor: "#f8d7da",
						borderLeft: "4px solid #e74c3c",
						color: "#721c24",
					}}
				>
					<strong>Error:</strong> {errorMessage}
				</div>
			)}

			{successMessage && (
				<div
					className="card"
					style={{
						backgroundColor: "#d4edda",
						borderLeft: "4px solid #27ae60",
						color: "#155724",
					}}
				>
					<strong>Success:</strong> {successMessage}
				</div>
			)}

			<div className="card">
				<h2>📋 Loan Approval & Management System</h2>
				<p>
					Admin view for creating loan applications, approvals, and tracking payments with
					late fee assessment.
				</p>
				<button
					className="btn btn-primary"
					onClick={() => {
						resetLoanForm();
						setShowLoanForm(true);
						setSearchPhase(true);
					}}
					style={{ marginTop: "1rem" }}
				>
					+ Create New Loan Application
				</button>
			</div>

			{showLoanForm && searchPhase && !selectedCustomer && (
				<div
					className="card"
					style={{ backgroundColor: "#f9f9f9", borderLeft: "4px solid #f39c12" }}
				>
					<h3>Step 1: Search Customer Profile</h3>
					<p style={{ color: "#999" }}>
						Customer must exist in system before applying for loan.
					</p>
					<form onSubmit={handleSearchCustomer} style={{ marginBottom: "1rem" }}>
						<div
							style={{
								display: "flex",
								gap: "1rem",
								alignItems: "flex-end",
								flexWrap: "wrap",
							}}
						>
							<div
								className="form-group"
								style={{ flex: 1, minWidth: "200px", marginBottom: 0 }}
							>
								<label>Search by National ID</label>
								<input
									type="text"
									value={searchQuery}
									onChange={(e) => setSearchQuery(e.target.value)}
									placeholder="e.g. 25001011234567"
								/>
							</div>
							<button type="submit" className="btn btn-primary">
								Search Customer
							</button>
						</div>
					</form>

					{searchResults.length > 0 && (
						<div
							style={{
								backgroundColor: "#d4edda",
								padding: "1rem",
								borderRadius: "4px",
							}}
						>
							<h5>Customer Found ({searchResults.length})</h5>
							{searchResults.map((customer) => (
								<div
									key={customer.customerId}
									style={{
										padding: "0.8rem",
										backgroundColor: "#fff",
										border: "1px solid #27ae60",
										borderRadius: "4px",
										marginBottom: "0.5rem",
										display: "flex",
										justifyContent: "space-between",
										alignItems: "center",
									}}
								>
									<div>
										<strong>{customer.name}</strong>
										<br />
										<small style={{ color: "#999" }}>
											ID: {customer.nationalId} | Phone:{" "}
											{customer.phoneNumber}
										</small>
									</div>
									<button
										className="btn btn-success"
										onClick={() => handleSelectCustomer(customer)}
									>
										Select This Customer
									</button>
								</div>
							))}
						</div>
					)}
				</div>
			)}

			{selectedCustomer && showLoanForm && (
				<div
					className="card"
					style={{
						backgroundColor: "#d4edda",
						borderLeft: "4px solid #27ae60",
						marginBottom: "1rem",
					}}
				>
					<h4>✓ Step 1 Complete: Customer Found</h4>
					<p>
						<strong>Name:</strong> {selectedCustomer.name}
					</p>
					<p>
						<strong>National ID:</strong> {selectedCustomer.nationalId}
					</p>
				</div>
			)}

			{showLoanForm && selectedCustomer && (
				<div
					className="card"
					style={{ backgroundColor: "#f9f9f9", borderLeft: "4px solid #667eea" }}
				>
					<h3>Step 2: Submit Loan Application (Activity Diagram)</h3>
					<form onSubmit={handleSubmitLoan}>
						<div className="form-group">
							<label>Loan Type *</label>
							<select
								name="loanTypeId"
								value={loanForm.loanTypeId}
								onChange={handleLoanFormChange}
								required
							>
								<option value="">-- Select Loan Type --</option>
								{loanTypes.map((type) => (
									<option key={type.loanTypeId} value={type.loanTypeId}>
										{type.name} ({type.durationInMonths} months @{" "}
										{(type.interestRate * 100).toFixed(1)}%)
									</option>
								))}
							</select>
						</div>

						<div className="form-group">
							<label>Principal Amount *</label>
							<input
								type="number"
								name="principalAmount"
								value={loanForm.principalAmount}
								onChange={handleLoanFormChange}
								placeholder="0.00"
								step="0.01"
								min="0"
								required
							/>
						</div>

						<div className="form-group">
							<label>Origination Date *</label>
							<input
								type="date"
								name="originationDate"
								value={loanForm.originationDate}
								onChange={handleLoanFormChange}
								required
							/>
							{loanForm.originationDate && loanForm.loanTypeId && (
								<small style={{ color: "#667eea", fontWeight: "bold" }}>
									Maturity Date:{" "}
									{calculateMaturityDate(
										loanForm.originationDate,
										loanForm.loanTypeId,
									)}
								</small>
							)}
						</div>

						<button type="submit" className="btn btn-success">
							Submit Loan Application (Create Pending)
						</button>
						<button
							type="button"
							className="btn btn-danger"
							onClick={resetLoanForm}
							style={{ marginLeft: "0.5rem" }}
						>
							Cancel
						</button>
					</form>
				</div>
			)}

			<div className="grid">
				<div className="stat-card">
					<h3>{stats.total}</h3>
					<p>Total Loans</p>
				</div>
				<div className="stat-card" style={{ borderLeft: "4px solid #f39c12" }}>
					<h3 style={{ color: "#f39c12" }}>{stats.pendingApproval}</h3>
					<p>⏳ Pending Approval</p>
				</div>
				<div className="stat-card" style={{ borderLeft: "4px solid #27ae60" }}>
					<h3 style={{ color: "#27ae60" }}>{stats.active}</h3>
					<p>✓ Active Loans</p>
				</div>
				<div className="stat-card" style={{ borderLeft: "4px solid #0c63e4" }}>
					<h3 style={{ color: "#0c63e4" }}>{stats.closed}</h3>
					<p>✓ Closed Loans</p>
				</div>
				<div className="stat-card" style={{ borderLeft: "4px solid #e74c3c" }}>
					<h3 style={{ color: "#e74c3c" }}>{stats.defaulted}</h3>
					<p>⚠️ Defaulted</p>
				</div>
			</div>

			<div className="card">
				<h3>
					Outstanding Loan Balance:{" "}
					<span style={{ color: "#e74c3c" }}>${stats.totalOutstanding.toFixed(2)}</span>
				</h3>
				<p style={{ color: "#999" }}>Total amount owed by active borrowers</p>
			</div>

			<div className="card">
				<h3>Filter by Status</h3>
				<div
					style={{
						display: "flex",
						gap: "0.5rem",
						marginBottom: "1rem",
						flexWrap: "wrap",
					}}
				>
					<button
						className={statusFilter === "all" ? "btn btn-primary" : "btn"}
						onClick={() => setStatusFilter("all")}
						style={{
							backgroundColor: statusFilter === "all" ? "#667eea" : "#ccc",
							color: "white",
						}}
					>
						All ({stats.total})
					</button>
					{stats.pendingApproval > 0 && (
						<button
							className={statusFilter === "Pending Approval" ? "btn" : "btn"}
							onClick={() => setStatusFilter("Pending Approval")}
							style={{
								backgroundColor:
									statusFilter === "Pending Approval" ? "#f39c12" : "#ccc",
								color: "white",
							}}
						>
							Pending ({stats.pendingApproval})
						</button>
					)}
					<button
						className={statusFilter === "Active" ? "btn btn-success" : "btn"}
						onClick={() => setStatusFilter("Active")}
						style={{
							backgroundColor: statusFilter === "Active" ? "#27ae60" : "#ccc",
							color: "white",
						}}
					>
						Active ({stats.active})
					</button>
					<button
						className={statusFilter === "Closed" ? "btn" : "btn"}
						onClick={() => setStatusFilter("Closed")}
						style={{
							backgroundColor: statusFilter === "Closed" ? "#0c63e4" : "#ccc",
							color: "white",
						}}
					>
						Closed ({stats.closed})
					</button>
					<button
						className={statusFilter === "Defaulted" ? "btn btn-danger" : "btn"}
						onClick={() => setStatusFilter("Defaulted")}
						style={{
							backgroundColor: statusFilter === "Defaulted" ? "#e74c3c" : "#ccc",
							color: "white",
						}}
					>
						Defaulted ({stats.defaulted})
					</button>
				</div>
			</div>

			<div className="card">
				<h3>Loans List ({filteredLoans.length})</h3>
				{filteredLoans.length === 0 ? (
					<p>No loans found with the selected status.</p>
				) : (
					<div>
						{filteredLoans.map((loan) => {
							const colors = getStatusColor(loan.status);
							return (
								<div
									key={loan.loanId}
									style={{
										borderBottom: "1px solid #eee",
										paddingBottom: "1rem",
										marginBottom: "1rem",
									}}
								>
									<div
										onClick={() => toggleExpanded(loan.loanId)}
										style={{
											cursor: "pointer",
											padding: "0.8rem",
											backgroundColor: "#f9f9f9",
											borderRadius: "4px",
											border: colors.border,
										}}
									>
										<strong>Loan #{loan.loanId}</strong> -{" "}
										{getCustomerName(loan.customerId)} |
										<span style={{ marginLeft: "1rem" }}>
											Type: {getLoanTypeName(loan.loanTypeId)}
										</span>{" "}
										|
										<span style={{ marginLeft: "1rem" }}>
											Outstanding: $
											{parseFloat(loan.currentBalance).toFixed(2)}
										</span>{" "}
										|
										<span
											style={{
												marginLeft: "1rem",
												padding: "0.2rem 0.6rem",
												backgroundColor: colors.bg,
												color: colors.color,
												borderRadius: "3px",
												fontWeight: "bold",
											}}
										>
											{loan.status}
										</span>
										<span style={{ float: "right" }}>
											{expandedLoanId === loan.loanId ? "▼" : "▶"}
										</span>
									</div>

									{expandedLoanId === loan.loanId && (
										<div
											style={{
												marginTop: "1rem",
												paddingLeft: "1rem",
												borderLeft: "3px solid #667eea",
												backgroundColor: "#f9f9f9",
												padding: "1rem",
											}}
										>
											<table style={{ width: "100%", marginBottom: "1rem" }}>
												<tbody>
													<tr>
														<td>
															<strong>Principal Amount:</strong>
														</td>
														<td>
															$
															{parseFloat(
																loan.principalAmount,
															).toFixed(2)}
														</td>
														<td
															style={{
																textAlign: "right",
																color: "#999",
															}}
														>
															Loan disbursed amount
														</td>
													</tr>
													<tr style={{ backgroundColor: "#fff" }}>
														<td>
															<strong>Current Balance:</strong>
														</td>
														<td>
															$
															{parseFloat(
																loan.currentBalance,
															).toFixed(2)}
														</td>
														<td
															style={{
																textAlign: "right",
																color: "#999",
															}}
														>
															Remaining amount owed
														</td>
													</tr>
													<tr>
														<td>
															<strong>Amount Paid:</strong>
														</td>
														<td>
															$
															{(
																parseFloat(loan.principalAmount) -
																parseFloat(loan.currentBalance)
															).toFixed(2)}
														</td>
														<td
															style={{
																textAlign: "right",
																color: "#999",
															}}
														>
															Total paid to date
														</td>
													</tr>
													<tr style={{ backgroundColor: "#fff" }}>
														<td>
															<strong>Origination Date:</strong>
														</td>
														<td>{loan.originationDate}</td>
														<td
															style={{
																textAlign: "right",
																color: "#999",
															}}
														>
															Loan issue date
														</td>
													</tr>
													<tr>
														<td>
															<strong>Maturity Date:</strong>
														</td>
														<td>{loan.maturityDate || "N/A"}</td>
														<td
															style={{
																textAlign: "right",
																color: "#999",
															}}
														>
															Expected payoff date
														</td>
													</tr>
												</tbody>
											</table>

											{loan.status === "Pending Approval" && (
												<div
													style={{
														backgroundColor: "#fff3cd",
														padding: "1rem",
														borderRadius: "4px",
														marginBottom: "1rem",
													}}
												>
													<h5>
														Action Required: Approve or Reject This Loan
													</h5>
													<button
														className="btn btn-success"
														onClick={() =>
																							handleApproveLoan(loan.loanId)
														}
														style={{ marginRight: "0.5rem" }}
													>
														Approve Loan (Disburse Funds)
													</button>
													<button
														className="btn btn-danger"
														onClick={() =>
																							handleRejectLoan(loan.loanId)
														}
													>
														Reject Loan
													</button>
												</div>
											)}

											{loan.status === "Active" && (
												<div
													style={{
														backgroundColor: "#e7f3ff",
														padding: "1rem",
														borderRadius: "4px",
														marginBottom: "1rem",
													}}
												>
													<h5>Loan Status Management</h5>
													<button
														className="btn"
														onClick={() =>
																							handleUpdateLoanStatus(
																							loan.loanId,
																"Defaulted",
															)
														}
														style={{ marginRight: "0.5rem" }}
													>
														Mark as Defaulted
													</button>
													<button
														className="btn"
														onClick={() =>
																							handleUpdateLoanStatus(
																							loan.loanId,
																"In Collections",
															)
														}
													>
														Mark as In Collections
													</button>
												</div>
											)}

											<h4
												style={{
													marginTop: "1.5rem",
													marginBottom: "0.5rem",
												}}
											>
												Payment History
											</h4>
											{loanPayments[loan.loanId] &&
											loanPayments[loan.loanId].length > 0 ? (
												<table
													style={{
														width: "100%",
														fontSize: "0.9rem",
														marginBottom: "1rem",
													}}
												>
													<thead>
														<tr
															style={{
																backgroundColor: "#667eea",
																color: "white",
															}}
														>
															<th>Payment Date</th>
															<th>Amount Paid</th>
															<th>Principal</th>
															<th>Interest</th>
															<th>Late Fee</th>
														</tr>
													</thead>
													<tbody>
														{loanPayments[loan.loanId].map(
															(payment) => (
																<tr
																	key={payment.paymentId}
																	style={{
																		backgroundColor: "#f9f9f9",
																	}}
																>
																	<td>
																		{new Date(
																			payment.paymentDate,
																		).toLocaleDateString()}
																	</td>
																	<td>
																		<strong>
																			$
																			{parseFloat(
																				payment.totalAmountPaid,
																			).toFixed(2)}
																		</strong>
																	</td>
																	<td>
																		$
																		{parseFloat(
																			payment.principalPortion,
																		).toFixed(2)}
																	</td>
																	<td>
																		$
																		{parseFloat(
																			payment.interestPortion,
																		).toFixed(2)}
																	</td>
																	<td
																		style={{
																			color:
																				parseFloat(
																					payment.lateFeeAssessed,
																				) > 0
																					? "#e74c3c"
																					: "#999",
																			fontWeight:
																				parseFloat(
																					payment.lateFeeAssessed,
																				) > 0
																					? "bold"
																					: "normal",
																		}}
																	>
																		$
																		{parseFloat(
																				payment.lateFeeAssessed,
																		).toFixed(2)}
																	</td>
																</tr>
															),
														)}
													</tbody>
												</table>
											) : (
												<p style={{ fontSize: "0.9rem", color: "#999" }}>
													No payments recorded yet.
												</p>
											)}

											{loan.status === "Active" && (
												<div
													style={{
														backgroundColor: "#f0f0f0",
														padding: "1rem",
														borderRadius: "4px",
													}}
												>
													{expandedPaymentForm === loan.loanId ? (
														<form
															onSubmit={(e) =>
																handleRecordPayment(loan.loanId, e)
															}
														>
															<h5>
																Record Payment (with optional late
																fee)
															</h5>
															<div className="form-group">
																<label>Payment Date</label>
																<input
																	type="date"
																	name="paymentDate"
																	value={paymentForm.paymentDate}
																	onChange={
																		handlePaymentFormChange
																	}
																/>
															</div>
															<div className="form-group">
																<label>Total Amount Paid *</label>
																<input
																	type="number"
																	name="totalAmountPaid"
																	value={
																		paymentForm.totalAmountPaid
																	}
																	onChange={
																		handlePaymentFormChange
																	}
																	placeholder="0.00"
																	step="0.01"
																	required
																/>
															</div>
															<div className="form-group">
																<label>Principal Portion *</label>
																<input
																	type="number"
																	name="principalPortion"
																	value={
																		paymentForm.principalPortion
																	}
																	onChange={
																		handlePaymentFormChange
																	}
																	placeholder="0.00"
																	step="0.01"
																	required
																/>
															</div>
															<div className="form-group">
																<label>Interest Portion *</label>
																<input
																	type="number"
																	name="interestPortion"
																	value={
																		paymentForm.interestPortion
																	}
																	onChange={
																		handlePaymentFormChange
																	}
																	placeholder="0.00"
																	step="0.01"
																	required
																/>
															</div>
															<div className="form-group">
																<label
																	style={{
																		display: "flex",
																		alignItems: "center",
																		gap: "0.5rem",
																	}}
																>
																	<input
																		type="checkbox"
																		name="lateFeeAssessed"
																		checked={
																			paymentForm.lateFeeAssessed
																		}
																		onChange={
																			handlePaymentFormChange
																		}
																	/>
																	Assess Late Fee (extend use
																	case)
																</label>
															</div>
															{paymentForm.lateFeeAssessed && (
																<div className="form-group">
																	<label>Late Fee Amount</label>
																	<input
																		type="number"
																		name="lateFeeAmount"
																		value={
																			paymentForm.lateFeeAmount
																		}
																		onChange={
																			handlePaymentFormChange
																		}
																		placeholder="0.00"
																		step="0.01"
																	/>
																</div>
															)}
															<button
																type="submit"
																className="btn btn-success"
																style={{ marginRight: "0.5rem" }}
															>
																Record Payment
															</button>
															<button
																type="button"
																className="btn"
																onClick={() => {
																	setExpandedPaymentForm(null);
																	setPaymentForm({
																		totalAmountPaid: "",
																		principalPortion: "",
																		interestPortion: "",
																		lateFeeAssessed: false,
																		lateFeeAmount: "0",
																		paymentDate: new Date()
																			.toISOString()
																			.split("T")[0],
																	});
																}}
															>
																Cancel
															</button>
														</form>
													) : (
														<button
															className="btn btn-primary"
															onClick={() =>
																setExpandedPaymentForm(loan.loanId)
															}
														>
															+ Record Payment
														</button>
													)}
												</div>
											)}
										</div>
									)}
								</div>
							);
						})}
					</div>
				)}
			</div>

			{/* <div className="card">
				<h2>Loan Status Summary</h2>
				<table>
					<thead>
						<tr>
							<th>Status</th>
							<th>Count</th>
							<th>Total Principal</th>
							<th>Outstanding Balance</th>
						</tr>
					</thead>
					<tbody>
						{[
							"Pending Approval",
							"Active",
							"Closed",
							"Defaulted",
							"In Collections",
						].map((status) => {
							const statusLoans = loans.filter((l) => l.Status === status);
							const totalPrincipal = statusLoans.reduce(
								(sum, l) => sum + parseFloat(l.principalAmount),
								0,
							);
							const totalBalance = statusLoans.reduce(
								(sum, l) => sum + parseFloat(l.currentBalance),
								0,
							);
							return statusLoans.length > 0 ? (
								<tr key={status}>
									<td>{status}</td>
									<td>{statusLoans.length}</td>
									<td>${totalPrincipal.toFixed(2)}</td>
									<td>${totalBalance.toFixed(2)}</td>
								</tr>
							) : null;
						})}
					</tbody>
				</table>
			</div> */}

			<div className="card">
				<h2>Admin Workflow Notes</h2>
				<ul style={{ lineHeight: "1.8", color: "#555" }}>
					<li>
						✓ <strong>Create Loan (Activity):</strong> Admin searches for customer, then
						submits loan application
					</li>
					<li>
						✓ <strong>Pending Status:</strong> New loans created with "Pending Approval"
						status
					</li>
					<li>
						✓ <strong>Approve Loan:</strong> Disburses principal amount to customer's
						first account
					</li>
					<li>
						✓ <strong>Reject Loan:</strong> Removes loan application from system
					</li>
					<li>
						✓ <strong>Late Fee Assessment (extend use case):</strong> Optional checkbox
						when recording payments
					</li>
					<li>
						✓ <strong>Loan States:</strong> Active → Closed (balance=0), or Active →
						Defaulted/In Collections (admin action)
					</li>
					<li>
						💡 <strong>Payments:</strong> Principal and interest portions tracked
						separately with optional late fees
					</li>
				</ul>
			</div>
		</div>
	);
}

export default LoanApprovalSystem;

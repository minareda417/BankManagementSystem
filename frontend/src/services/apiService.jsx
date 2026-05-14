import { useAuth } from "../context/Auth/AuthContext"; // Adjust path if needed
import axios from "axios";
import { mockDatabase, saveMockDatabase } from "../mockDatabase";

const API_BASE =
	import.meta.env.VITE_API_BASE_URL || "http://localhost:8000/api/v1";

export const useApiService = () => {
	const { token } = useAuth();

	// Helper to get authenticated headers
	const getAuthHeaders = () => ({
		headers: { authorization: `Bearer ${token}` },
	});

	async function getCustomers() {
		const response = await fetch(`${API_BASE}/customers`, getAuthHeaders());

		if (!response.ok) {
			console.log("Invalid response");
			return;
		}

		const data = await response.json();
		return data;
	}

	async function getCustomerById(id) {
		const response = await fetch(`${API_BASE}/customers/${id}`, getAuthHeaders());

		if (!response.ok) {
			console.log("Invalid response");
			return;
		}

		const data = await response.json();
		return data;
	}

	async function searchCustomers(query, searchBy = "nationalId") {
		const customers = await getCustomers();
		if (!customers) {
			return [];
		}

		const normalizedQuery = query.toLowerCase().trim();
		return customers.filter((customer) => {
			const fieldValue = customer[searchBy]
				? String(customer[searchBy]).toLowerCase()
				: "";
			return fieldValue.includes(normalizedQuery);
		});
	}

	async function getAllBranches() {
		const response = await fetch(`${API_BASE}/branches`, getAuthHeaders());

		if (!response.ok) {
			console.log("Invalid response");
			return;
		}

		const data = await response.json();
		return data;
	}

	async function getAllAccounts() {
		const response = await fetch(`${API_BASE}/accounts`, getAuthHeaders());

		if (!response.ok) {
			console.log("Invalid response");
			return;
		}

		const data = await response.json();
		return data;
	}

	async function getAccountsByCustomer(customerId) {
		const response = await fetch(
			`${API_BASE}/accounts/customers/${customerId}`,
			getAuthHeaders(),
		);

		if (!response.ok) {
			console.log("Invalid response");
			return;
		}

		const data = await response.json();
		return data;
	}

	async function getAllAccountTypes() {
		const response = await fetch(`${API_BASE}/account-types`, getAuthHeaders());

		if (!response.ok) {
			console.log("Invalid response");
			return;
		}

		const data = await response.json();
		return data;
	}

	async function getAllTransactions() {
		const response = await fetch(`${API_BASE}/transactions`, getAuthHeaders());

		if (!response.ok) {
			console.log("Invalid response");
			return;
		}

		const data = await response.json();
		return data;
	}

	async function getAllLoans() {
		const response = await fetch(`${API_BASE}/loans`, getAuthHeaders());

		if (!response.ok) {
			console.log("Invalid response");
			return;
		}

		const data = await response.json();
		return data;
	}

	async function getLoansByCustomer(customerId) {
		const response = await fetch(
			`${API_BASE}/loans/customers/${customerId}`,
			getAuthHeaders(),
		);

		if (!response.ok) {
			console.log("Invalid response");
			return;
		}

		const data = await response.json();
		return data;
	}

	async function getAllLoanTypes() {
		const response = await fetch(`${API_BASE}/loan-types`, getAuthHeaders());

		if (!response.ok) {
			console.log("Invalid response");
			return;
		}

		const data = await response.json();
		return data;
	}

	async function getLoanPayments(loanId) {
		const response = await fetch(`${API_BASE}/loans/${loanId}/payments`, getAuthHeaders());

		if (!response.ok) {
			console.log("Invalid response");
			return;
		}

		const data = await response.json();
		return data;
	}

	async function createCustomer(customerData) {
		const response = await fetch(`${API_BASE}/customers`, {
			method: "POST",
			headers: {
				"content-type": "application/json",
				authorization: `Bearer ${token}`,
			},
			body: JSON.stringify({
				name: customerData.name,
				phoneNumber: customerData.phoneNumber,
				address: customerData.address,
				birthday: customerData.birthday,
				nationalId: customerData.nationalId,
				profession: customerData.profession,
			}),
		});

		if (!response.ok) {
			console.log("Invalid response");
			return;
		}

		const data = await response.json();
		return data;
	}

	async function updateCustomer(id, customerData) {
		const response = await fetch(`${API_BASE}/customers/${id}`, {
			method: "PUT",
			headers: {
				"content-type": "application/json",
				authorization: `Bearer ${token}`,
			},
			body: JSON.stringify({
				name: customerData.name,
				phoneNumber: customerData.phoneNumber,
				address: customerData.address,
				birthday: customerData.birthday,
				nationalId: customerData.nationalId,
				profession: customerData.profession,
			}),
		});

		if (!response.ok) {
			console.log("Invalid response");
			return;
		}

		const data = await response.json();
		return data;
	}

	async function deleteCustomer(id) {
		const response = await fetch(`${API_BASE}/customers/${id}`, {
			method: "DELETE",
			headers: {
				"content-type": "application/json",
				authorization: `Bearer ${token}`,
			},
		});

		if (!response.ok) {
			console.log("Invalid response");
			return;
		}

		const data = await response.json();
		return data;
	}

	async function createAccount(accountData) {
		const response = await fetch(`${API_BASE}/accounts`, {
			method: "POST",
			headers: {
				"content-type": "application/json",
				authorization: `Bearer ${token}`,
			},
			body: JSON.stringify({
				customerId: accountData.customerId,
				branchId: accountData.branchId,
				typeId: accountData.typeId,
				balance: accountData.balance,
			}),
		});

		if (!response.ok) {
			console.log("Invalid response");
			return;
		}

		const data = await response.json();
		return data;
	}

	async function transferFunds(senderAccountId, receiverAccountId, amount) {
		const response = await fetch(`${API_BASE}/transactions/transfer`, {
			method: "POST",
			headers: {
				"content-type": "application/json",
				authorization: `Bearer ${token}`,
			},
			body: JSON.stringify({
				senderId: senderAccountId,
				receiverId: receiverAccountId,
				amount: amount,
				status: "pending",
			}),
		});

		if (!response.ok) {
			console.log("Invalid response");
			return;
		}

		const data = await response.json();
		return data;
	}

	async function approveTransaction(transactionId) {
		return axios.post(
			`${API_BASE}/transactions/${transactionId}/approve`,
			{},
			getAuthHeaders(),
		);
	}

	async function rejectTransaction(transactionId, reason = "") {
		return axios.post(
			`${API_BASE}/transactions/${transactionId}/reject`,
			{ reason },
			getAuthHeaders(),
		);
	}

	async function createLoan(loanData) {
		const response = await fetch(`${API_BASE}/loans`, {
			method: "POST",
			headers: {
				"content-type": "application/json",
				authorization: `Bearer ${token}`,
			},
			body: JSON.stringify({
				customerId: loanData.customerId,
				loanTypeId: loanData.loanTypeId,
				principalAmount: loanData.principalAmount,
				currentBalance: loanData.currentBalance,
				originationDate: loanData.originationDate,
				maturityDate: loanData.maturityDate,
				status: "Active",
			}),
		});

		if (!response.ok) {
			console.log("Invalid response");
			return;
		}

		const data = await response.json();
		return data;
	}

	async function approveLoan(loanId) {
		const response = await fetch(`${API_BASE}/loans/${loanId}/approve`, {
			method: "POST",
			headers: {
				"content-type": "application/json",
				authorization: `Bearer ${token}`,
			},
		});

		if (!response.ok) {
			console.log("Invalid response");
			return;
		}

		const data = await response.json();
		return data;
	}

	async function rejectLoan(loanId, reason = "") {
		const response = await fetch(`${API_BASE}/loans/${loanId}/reject`, {
			method: "POST",
			headers: {
				"content-type": "application/json",
				authorization: `Bearer ${token}`,
			},
			body: JSON.stringify({ reason }),
		});

		if (!response.ok) {
			console.log("Invalid response");
			return;
		}

		const data = await response.json();
		return data;
	}

	async function recordLoanPayment(loanId, paymentData) {
		const response = await fetch(`${API_BASE}/loans/${loanId}/payments`, {
			method: "POST",
			headers: {
				"content-type": "application/json",
				authorization: `Bearer ${token}`,
			},
			body: JSON.stringify({
				paymentDate: paymentData.paymentDate,
				totalAmountPaid: paymentData.totalAmountPaid,
				principalPortion: paymentData.principalPortion,
				interestPortion: paymentData.interestPortion,
				lateFeeAssessed: paymentData.lateFeeAssessed,
			}),
		});

		if (!response.ok) {
			console.log("Invalid response");
			return;
		}

		const data = await response.json();
		return data;
	}

	async function updateLoanStatus(loanId, newStatus) {
		const response = await fetch(`${API_BASE}/loans/${loanId}/status`, {
			method: "PUT",
			headers: {
				"content-type": "application/json",
				authorization: `Bearer ${token}`,
			},
			body: JSON.stringify({ status: newStatus }),
		});

		if (!response.ok) {
			console.log("Invalid response");
			return;
		}

		const data = await response.json();
		return data;
	}

	// Return the methods to be consumed by the components
	return {
		getCustomers,
		getCustomerById,
		searchCustomers,
		getAllBranches,
		getAllAccounts,
		getAccountsByCustomer,
		getAllAccountTypes,
		getAllTransactions,
		getAllLoans,
		getLoansByCustomer,
		getAllLoanTypes,
		getLoanPayments,
		createCustomer,
		updateCustomer,
		deleteCustomer,
		createAccount,
		transferFunds,
		approveTransaction,
		rejectTransaction,
		createLoan,
		approveLoan,
		rejectLoan,
		recordLoanPayment,
		updateLoanStatus,
	};
};

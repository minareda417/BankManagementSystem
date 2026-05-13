import { useAuth } from "../context/Auth/AuthContext"; // Adjust path if needed
import axios from "axios";
import { mockDatabase, saveMockDatabase } from "../mockDatabase";

const API_BASE = "http://localhost:8000";
const USE_MOCK_DATA = false; // Add your mock condition here

export const useApiService = () => {
	const { token } = useAuth();

	// Helper to get authenticated headers
	const getAuthHeaders = () => ({
		headers: { authorization: `Bearer ${token}` },
	});

	async function getCustomers() {
		const response = await fetch(`${API_BASE}/customers/getallcustomersinfo`, getAuthHeaders());

		if (!response.ok) {
			console.log("Invalid response");
			return;
		}

		const data = await response.json();
		return data;
	}

	async function getCustomerById(id) {}

	async function searchCustomers(query, searchBy = "national_id") {}

	async function getAllBranches() {
		const response = await fetch(`${API_BASE}/branches/getallbranchesinfo`, getAuthHeaders());

		if (!response.ok) {
			console.log("Invalid response");
			return;
		}

		const data = await response.json();
		return data;
	}

	async function getAllAccounts() {
		const response = await fetch(`${API_BASE}/accounts/getallaccountsinfo`, getAuthHeaders());

		if (!response.ok) {
			console.log("Invalid response");
			return;
		}

		const data = await response.json();
		return data;
	}

	async function getAccountsByCustomer(customerId) {}

	async function getAllAccountTypes() {
		const response = await fetch(
			`${API_BASE}/account-types/getallaccounttypesinfo`,
			getAuthHeaders(),
		);

		if (!response.ok) {
			console.log("Invalid response");
			return;
		}

		const data = await response.json();
		return data;
	}

	async function getAllTransactions() {
		const response = await fetch(
			`${API_BASE}/transactions/getalltransactions`,
			getAuthHeaders(),
		);

		if (!response.ok) {
			console.log("Invalid response");
			return;
		}

		const data = await response.json();
		return data;
	}

	async function getAllLoans() {
		const response = await fetch(`${API_BASE}/loans/getallloans`, getAuthHeaders());

		if (!response.ok) {
			console.log("Invalid response");
			return;
		}

		const data = await response.json();
		return data;
	}

	async function getLoansByCustomer(customerId) {
		if (USE_MOCK_DATA) {
			const loans = mockDatabase.loans.filter((l) => l.CustomerID === customerId);
			return { data: loans };
		}
		return axios.get(`${API_BASE}/loans?customer_id=${customerId}`, getAuthHeaders());
	}

	async function getAllLoanTypes() {
		const response = await fetch(
			`${API_BASE}/loan-types/getallloantypesinfo`,
			getAuthHeaders(),
		);

		if (!response.ok) {
			console.log("Invalid response");
			return;
		}

		const data = await response.json();
		return data;
	}

	async function getLoanPayments(loanId) {
		const response = await fetch(
			`${API_BASE}/loan-payments/getloanpayments/${loanId}`,
			getAuthHeaders(),
		);

		if (!response.ok) {
			console.log("Invalid response");
			return;
		}

		const data = await response.json();
		return data;
	}

	async function createCustomer(customerData) {
		const response = await fetch(`${API_BASE}/customers/addnewcustomer`, {
			method: "POST",
			headers: {
				"content-type": "application/json",
				authorization: `Bearer ${token}`,
			},
			body: JSON.stringify({
				name: customerData.name,
				phoneNumber: customerData.phone_number,
				address: customerData.address,
				birthday: customerData.birthday,
				nationalId: customerData.national_id,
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
		const response = await fetch(`${API_BASE}/customers/updatecustomer/${id}`, {
			method: "PUT",
			headers: {
				"content-type": "application/json",
				authorization: `Bearer ${token}`,
			},
			body: JSON.stringify({
				name: customerData.name,
				phoneNumber: customerData.phone_number,
				address: customerData.address,
				birthday: customerData.birthday,
				nationalId: customerData.national_id,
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
		const response = await fetch(`${API_BASE}/customers/deletecustomer/${id}`, {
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
		const response = await fetch(`${API_BASE}/accounts/addaccount`, {
			method: "POST",
			headers: {
				"content-type": "application/json",
				authorization: `Bearer ${token}`,
			},
			body: JSON.stringify({
				customerId: accountData.customer_id,
				branchId: accountData.branch_id,
				typeId: accountData.type_id,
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
		const response = await fetch(`${API_BASE}/loans/addnewloan`, {
			method: "POST",
			headers: {
				"content-type": "application/json",
				authorization: `Bearer ${token}`,
			},
			body: JSON.stringify({
				customerId: loanData.CustomerID,
				loanTypeId: loanData.LoanTypeID,
				principalPayment: loanData.principal_amount,
				currentBalance: loanData.current_balance,
				originationDate: loanData.OriginationDate,
				maturityDate: loanData.MaturityDate,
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

	async function approveLoan(loanId) {}

	async function rejectLoan(loanId, reason = "") {}

	async function recordLoanPayment(loanId, paymentData) {}

	async function updateLoanStatus(loanId, newStatus) {}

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

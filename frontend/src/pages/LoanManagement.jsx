import React, { useState, useEffect } from 'react';
import {useApiService} from '../services/apiService';

function LoanManagement() {
  const apiService = useApiService();
  const [loans, setLoans] = useState([]);
  const [loanPayments, setLoanPayments] = useState({});
  const [customers, setCustomers] = useState([]);
  const [loanTypes, setLoanTypes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expandedLoanId, setExpandedLoanId] = useState(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [loansRes, customersRes, typesRes] = await Promise.all([
        apiService.getLoans(),
        apiService.getCustomers(),
        apiService.getLoanTypes()
      ]);

      setLoans(loansRes.data);
      setCustomers(customersRes.data);
      setLoanTypes(typesRes.data);

      // Load payments for each loan
      const paymentsMap = {};
      for (const loan of loansRes.data) {
        try {
          const paymentsRes = await apiService.getLoanPayments(loan.LoanID);
          paymentsMap[loan.LoanID] = paymentsRes.data;
        } catch (error) {
          paymentsMap[loan.LoanID] = [];
        }
      }
      setLoanPayments(paymentsMap);
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getCustomerName = (customerId) => {
    const customer = customers.find(c => c.customer_id === customerId);
    return customer ? customer.name : 'Unknown';
  };

  const getLoanTypeName = (typeId) => {
    const type = loanTypes.find(t => t.loan_type_id === typeId);
    return type ? type.name : 'Unknown';
  };

  const toggleExpanded = (loanId) => {
    setExpandedLoanId(expandedLoanId === loanId ? null : loanId);
  };

  if (loading) {
    return <div className="card"><p>Loading loans...</p></div>;
  }

  return (
    <div>
      <div className="card">
        <h2>Loan Management</h2>
        <p>View and manage customer loans and loan payments.</p>
      </div>

      <div className="card">
        <h3>Active Loans ({loans.length})</h3>
        {loans.length === 0 ? (
          <p>No loans found.</p>
        ) : (
          <div>
            {loans.map(loan => (
              <div key={loan.LoanID} style={{ borderBottom: '1px solid #eee', paddingBottom: '1rem', marginBottom: '1rem' }}>
                <div onClick={() => toggleExpanded(loan.LoanID)} style={{ cursor: 'pointer', padding: '0.5rem', backgroundColor: '#f9f9f9', borderRadius: '4px' }}>
                  <strong>Loan #{loan.LoanID}</strong> - {getCustomerName(loan.CustomerID)} |
                  <span style={{ marginLeft: '1rem' }}>Type: {getLoanTypeName(loan.LoanTypeID)}</span> |
                  <span style={{ marginLeft: '1rem' }}>Balance: ${parseFloat(loan.CurrentBalance).toFixed(2)}</span> |
                  <span style={{ marginLeft: '1rem', padding: '0.2rem 0.5rem', backgroundColor: loan.Status === 'Active' ? '#d4edda' : '#f8d7da', borderRadius: '3px' }}>
                    {loan.Status}
                  </span>
                  <span style={{ float: 'right' }}>
                    {expandedLoanId === loan.LoanID ? '▼' : '▶'}
                  </span>
                </div>

                {expandedLoanId === loan.LoanID && (
                  <div style={{ marginTop: '1rem', paddingLeft: '1rem', borderLeft: '3px solid #667eea' }}>
                    <table style={{ width: '100%', marginBottom: '1rem' }}>
                      <tbody>
                        <tr>
                          <td><strong>Principal Amount:</strong></td>
                          <td>${parseFloat(loan.PrincipalAmount).toFixed(2)}</td>
                        </tr>
                        <tr>
                          <td><strong>Current Balance:</strong></td>
                          <td>${parseFloat(loan.CurrentBalance).toFixed(2)}</td>
                        </tr>
                        <tr>
                          <td><strong>Origination Date:</strong></td>
                          <td>{loan.OriginationDate}</td>
                        </tr>
                        <tr>
                          <td><strong>Maturity Date:</strong></td>
                          <td>{loan.MaturityDate || 'N/A'}</td>
                        </tr>
                        <tr>
                          <td><strong>Amount Paid:</strong></td>
                          <td>${(parseFloat(loan.PrincipalAmount) - parseFloat(loan.CurrentBalance)).toFixed(2)}</td>
                        </tr>
                      </tbody>
                    </table>

                    <h4>Payment History</h4>
                    {loanPayments[loan.LoanID] && loanPayments[loan.LoanID].length > 0 ? (
                      <table style={{ width: '100%', fontSize: '0.9rem' }}>
                        <thead>
                          <tr style={{ backgroundColor: '#f0f0f0' }}>
                            <th>Payment Date</th>
                            <th>Amount Paid</th>
                            <th>Principal</th>
                            <th>Interest</th>
                            <th>Late Fee</th>
                          </tr>
                        </thead>
                        <tbody>
                          {loanPayments[loan.LoanID].map(payment => (
                            <tr key={payment.PaymentID}>
                              <td>{new Date(payment.PaymentDate).toLocaleDateString()}</td>
                              <td>${parseFloat(payment.TotalAmountPaid).toFixed(2)}</td>
                              <td>${parseFloat(payment.PrincipalPortion).toFixed(2)}</td>
                              <td>${parseFloat(payment.InterestPortion).toFixed(2)}</td>
                              <td>${parseFloat(payment.LateFeeAssessed).toFixed(2)}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    ) : (
                      <p style={{ fontSize: '0.9rem', color: '#999' }}>No payments recorded yet.</p>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="card">
        <h3>Loan Summary</h3>
        <table>
          <thead>
            <tr>
              <th>Status</th>
              <th>Count</th>
              <th>Total Principal</th>
              <th>Total Balance</th>
            </tr>
          </thead>
          <tbody>
            {['Active', 'Closed', 'Defaulted', 'In Collections'].map(status => {
              const statusLoans = loans.filter(l => l.Status === status);
              const totalPrincipal = statusLoans.reduce((sum, l) => sum + parseFloat(l.PrincipalAmount), 0);
              const totalBalance = statusLoans.reduce((sum, l) => sum + parseFloat(l.CurrentBalance), 0);
              return (
                <tr key={status}>
                  <td>{status}</td>
                  <td>{statusLoans.length}</td>
                  <td>${totalPrincipal.toFixed(2)}</td>
                  <td>${totalBalance.toFixed(2)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default LoanManagement;

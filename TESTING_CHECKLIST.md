# Frontend Testing Checklist

## Prerequisites
- [ ] Node.js and npm installed
- [ ] Dependencies installed (`npm install`)
- [ ] No other services running on port 5173

## Setup & Launch
- [ ] Run `npm run dev`
- [ ] Browser opens at http://localhost:5173
- [ ] UI loads without errors
- [ ] Navigation menu visible with all 5 buttons

## Dashboard Testing
- [ ] Dashboard page loads
- [ ] Shows 3 stat cards: Customers, Accounts, Total Balance, Transactions, Loans
- [ ] All numbers display correctly
- [ ] System status shows "operational"
- [ ] Database mode shows "Mock Data (Testing)"

## Customer Management Testing
- [ ] Customer list displays 3 existing customers
- [ ] Click "Add New Customer" button
- [ ] Form appears with all required fields
- [ ] Fill out customer form completely
- [ ] Click "Add Customer" - new customer appears in list
- [ ] Customer count increases by 1
- [ ] Click "Edit" on a customer
- [ ] Form populates with customer data
- [ ] Modify data and save
- [ ] Changes appear in list
- [ ] Click "Delete" on a customer
- [ ] Confirmation dialog appears
- [ ] Customer is removed from list after confirmation

## Account Management Testing
- [ ] Account list displays 4 existing accounts
- [ ] Click "Create New Account" button
- [ ] Form appears with dropdown menus
- [ ] Select customer from dropdown
- [ ] Select branch from dropdown
- [ ] Select account type from dropdown
- [ ] Enter balance amount
- [ ] Click "Create Account"
- [ ] New account appears in table
- [ ] Account ID incremented correctly
- [ ] Balance displays with $ sign and 2 decimals

## Transaction Management Testing
- [ ] Transaction list displays 3 existing transactions
- [ ] Click "Transfer Funds" button
- [ ] Transfer form appears
- [ ] Select sender account from dropdown
- [ ] Select receiver account (different from sender)
- [ ] Enter transfer amount (less than sender balance)
- [ ] Click "Transfer"
- [ ] Success alert appears
- [ ] New transaction appears in list
- [ ] Transaction marked as "accepted"
- [ ] Sender's balance decreases
- [ ] Receiver's balance increases

## Loan Management Testing
- [ ] Loan list displays 3 active loans
- [ ] Each loan shows: ID, Customer, Type, Balance, Status
- [ ] Click on loan row to expand
- [ ] Expanded view shows:
  - [ ] Principal Amount
  - [ ] Current Balance
  - [ ] Origination Date
  - [ ] Maturity Date
  - [ ] Amount Paid calculation
  - [ ] Payment History table
- [ ] Payment history shows correct dates and amounts
- [ ] Summary table shows loan counts by status
- [ ] Summary table shows total amounts by status

## UI/UX Testing
- [ ] Navigation buttons are responsive (change color when hovered)
- [ ] Active page button highlighted differently
- [ ] Tables are readable and properly formatted
- [ ] Forms are easy to use
- [ ] Buttons are accessible and clickable
- [ ] Error messages appear when validation fails
- [ ] Success messages appear for successful operations

## Data Persistence (Mock Mode)
- [ ] Create a new customer
- [ ] Refresh page (F5)
- [ ] New customer still appears (in-session persistence)
- [ ] Create transaction
- [ ] Refresh page
- [ ] Transaction still appears

## Responsive Design
- [ ] Resize browser window (make it narrow)
- [ ] Layout adapts to mobile width
- [ ] Navigation menu remains accessible
- [ ] Tables remain readable
- [ ] Forms remain usable

## Error Handling
- [ ] Try to transfer more than available balance
- [ ] Error message appears
- [ ] Try submitting form with empty required fields
- [ ] Validation prevents submission
- [ ] Console has no JavaScript errors (F12 → Console)

## Final Checklist
- [ ] All pages load without errors
- [ ] Navigation between pages works smoothly
- [ ] Mock data loads correctly
- [ ] All CRUD operations work
- [ ] UI is professional and intuitive
- [ ] No console errors
- [ ] Ready for backend integration

## Notes for Issues

If any test fails:
1. Check browser console (F12)
2. Verify mock data is enabled in apiService.js
3. Clear browser cache (Ctrl+Shift+Delete)
4. Restart development server

## Integration with Real Backend

Once backend is ready:
1. Edit `frontend/src/services/apiService.js`
2. Change `USE_MOCK_DATA = false`
3. Start backend on port 8000
4. Refresh browser
5. Repeat all tests above with real data

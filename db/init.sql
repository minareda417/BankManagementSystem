CREATE DATABASE IF NOT EXISTS BANK;

USE BANK;

CREATE TABLE Branch (
    branch_id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(30) NOT NULL,
    address VARCHAR(30) NOT NULL
);

CREATE TABLE Customer (
    customer_id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(30) NOT NULL,
    phone_number VARCHAR(11) NOT NULL UNIQUE,
    address VARCHAR(30) NOT NULL,
    birthday DATE NOT NULL,
    national_id VARCHAR(14) NOT NULL UNIQUE,
    profession VARCHAR(30) -- Removed trailing comma
);

CREATE TABLE AccountType (
    type_id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(20) NOT NULL UNIQUE, -- Increased VARCHAR to fit "Money Market"
    interest_rate DECIMAL(5,4),
    min_balance_required DECIMAL(10,2)
);

CREATE TABLE Account (
    account_id INT PRIMARY KEY AUTO_INCREMENT,
    customer_id INT NOT NULL, -- Column declared before FK
    branch_id INT,            -- Column declared before FK
    type_id INT NOT NULL,     -- Column declared before FK
    balance DECIMAL(17, 2) NOT NULL DEFAULT 0.00,
    FOREIGN KEY(customer_id) REFERENCES Customer (customer_id) ON DELETE CASCADE,
    FOREIGN KEY(branch_id) REFERENCES Branch (branch_id) ON DELETE SET NULL,
    FOREIGN KEY(type_id) REFERENCES AccountType(type_id)
);

CREATE TABLE Transactions (
    transaction_id INT PRIMARY KEY AUTO_INCREMENT,
    sender_id INT NOT NULL,   -- Column declared before FK
    receiver_id INT NOT NULL, -- Column declared before FK
    transaction_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    amount DECIMAL(17, 2) NOT NULL,
    status ENUM('accepted', 'rejected', 'pending') NOT NULL, -- Fixed typo
    FOREIGN KEY (sender_id) REFERENCES Account(account_id),
    FOREIGN KEY (receiver_id) REFERENCES Account(account_id)
);

CREATE TABLE LoanType (
    loan_type_id INT PRIMARY KEY AUTO_INCREMENT, -- Renamed for clarity
    name VARCHAR(50) NOT NULL UNIQUE,
    interest_rate DECIMAL(5, 4),                 -- Added missing comma
    is_secured BOOLEAN,
    duration_in_months INT 
);

CREATE TABLE Loan (
    LoanID INT PRIMARY KEY AUTO_INCREMENT,
    CustomerID INT NOT NULL,                
    LoanTypeID INT NOT NULL,
    PrincipalAmount DECIMAL(15,2) NOT NULL,
    CurrentBalance DECIMAL(15,2) NOT NULL,
    OriginationDate DATE NOT NULL,
    MaturityDate DATE,             
    Status VARCHAR(20) DEFAULT 'Active', 
    FOREIGN KEY (CustomerID) REFERENCES Customer(customer_id) ON DELETE CASCADE,
    FOREIGN KEY (LoanTypeID) REFERENCES LoanType(loan_type_id), -- Fixed mapping
    CONSTRAINT chk_loan_status CHECK (Status IN ('Active', 'Closed', 'Defaulted', 'In Collections'))
);

CREATE TABLE LoanPayments (
    PaymentID INT PRIMARY KEY AUTO_INCREMENT,
    LoanID INT NOT NULL,
    PaymentDate TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    TotalAmountPaid DECIMAL(10,2) NOT NULL,
    PrincipalPortion DECIMAL(10,2) NOT NULL,
    InterestPortion DECIMAL(10,2) NOT NULL,
    LateFeeAssessed DECIMAL(10,2) DEFAULT 0.00, -- Removed trailing comma
    FOREIGN KEY (LoanID) REFERENCES Loan(LoanID)
);

CREATE TABLE Admin (
    admin_id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(30) NOT NULL,
    username VARCHAR(30) NOT NULL UNIQUE,
    password VARCHAR(30) NOT NULL,
    email VARCHAR(30) NOT NULL,
    address VARCHAR(30) NOT NULL,
    phone_number VARCHAR(11) NOT NULL UNIQUE 
);

DELIMITER //

CREATE TRIGGER after_transaction_insert
AFTER INSERT ON Transactions
FOR EACH ROW
BEGIN
    -- Only update balances if the transaction is approved
    IF NEW.status = 'accepted' THEN
        
        -- Deduct money from the sender
        UPDATE Account 
        SET balance = balance - NEW.amount 
        WHERE account_id = NEW.sender_id;
        
        -- Add money to the receiver
        UPDATE Account 
        SET balance = balance + NEW.amount 
        WHERE account_id = NEW.receiver_id;
        
    END IF;
END; //

DELIMITER ;

DELIMITER //

CREATE TRIGGER after_transaction_update
AFTER UPDATE ON Transactions
FOR EACH ROW
BEGIN
    -- Check if the status JUST changed to 'accepted' from something else
    IF NEW.status = 'accepted' AND OLD.status != 'accepted' THEN
        
        -- Deduct money from the sender
        UPDATE Account 
        SET balance = balance - NEW.amount 
        WHERE account_id = NEW.sender_id;
        
        -- Add money to the receiver
        UPDATE Account 
        SET balance = balance + NEW.amount 
        WHERE account_id = NEW.receiver_id;
        
    END IF;
END; //

DELIMITER ;
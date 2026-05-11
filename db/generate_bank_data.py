import random
from datetime import datetime, timedelta
from faker import Faker

# Initialize Faker with Egyptian locale for realistic local data
fake = Faker('ar_EG')
fake_en = Faker('en_US') # For usernames and emails to avoid Arabic script in URLs/Logins

# --- CONFIGURATION ---
NUM_CUSTOMERS = 100
NUM_ACCOUNTS = 150
NUM_TRANSACTIONS = 300
NUM_LOANS = 50
CURRENT_DATE = datetime(2026, 5, 11)

def escape_sql(text):
    """Escapes single quotes for SQL insertion."""
    if isinstance(text, str):
        return text.replace("'", "''")
    return text

def generate_seed_file():
    with open("seed_bank_data.sql", "w", encoding="utf-8") as f:
        f.write("USE bank;\n\n")
        
        f.write("-- ==========================================\n")
        f.write("-- 0. CLEANUP & RESET AUTO_INCREMENT\n")
        f.write("-- ==========================================\n")
        f.write("SET FOREIGN_KEY_CHECKS = 0;\n")
        tables = ['LoanPayments', 'Loan', 'Transactions', 'Account', 'Customer', 'Admin', 'LoanType', 'AccountType', 'Branch']
        for table in tables:
            f.write(f"TRUNCATE TABLE {table};\n")
        f.write("SET FOREIGN_KEY_CHECKS = 1;\n\n")

        f.write("-- ==========================================\n")
        f.write("-- 1. LOOKUP TABLES (Branches, Types, Admins)\n")
        f.write("-- ==========================================\n\n")

        # 1. Branches (Alexandria specific)
        alex_neighborhoods = ['Smouha', 'Gleem', 'Roushdy', 'Mandara', 'Borg El Arab', 'Miami']
        for i, hood in enumerate(alex_neighborhoods, start=1):
            address = f"{fake.building_number()} {fake.street_name()}, {hood}, Alexandria"
            f.write(f"INSERT INTO Branch (name, address) VALUES ('{hood} Branch', '{escape_sql(address)}');\n")
        f.write("\n")

        # 2. Account Types
        account_types = [
            ("Checking", 0.0000, 0.00),
            ("Savings", 0.0450, 1000.00),
            ("Money Market", 0.0525, 5000.00),
            ("CD", 0.0650, 10000.00)
        ]
        for name, rate, min_bal in account_types:
            f.write(f"INSERT INTO AccountType (name, interest_rate, min_balance_required) VALUES ('{name}', {rate}, {min_bal});\n")
        f.write("\n")

        # 3. Loan Types
        loan_types = [
            ("30-Year Fixed Mortgage", 0.0750, True, 360),
            ("60-Month Auto Loan", 0.0825, True, 60),
            ("Unsecured Personal Loan", 0.1250, False, 36)
        ]
        for name, rate, secured, duration in loan_types:
            f.write(f"INSERT INTO LoanType (name, interest_rate, is_secured, duration_in_months) VALUES ('{name}', {rate}, {secured}, {duration});\n")
        f.write("\n")

        # 4. Admins
        for _ in range(3):
            name = escape_sql(fake.name())
            username = escape_sql(fake_en.user_name())
            password = "hashed_password_123" # In reality, hash this!
            email = escape_sql(fake_en.company_email())
            # Replace literal newlines with commas for clean SQL
            address = escape_sql(fake.address().replace('\n', ', ')) 
            phone = fake.numerify('01#########')
            f.write(f"INSERT INTO Admin (name, username, password, email, address, phone_number) VALUES ('{name}', '{username}', '{password}', '{email}', '{address}', '{phone}');\n")
        f.write("\n")

        f.write("-- ==========================================\n")
        f.write("-- 2. CORE ENTITIES (Customers, Accounts)\n")
        f.write("-- ==========================================\n\n")

        # 5. Customers
        for i in range(1, NUM_CUSTOMERS + 1):
            name = escape_sql(fake.name())
            phone = fake.numerify('01#########') # Egyptian mobile format
            address = escape_sql(fake.address().replace('\n', ', '))
            birthday = fake.date_of_birth(minimum_age=18, maximum_age=80)
            national_id = fake.numerify('2#############') # 14-digit Egyptian National ID format
            profession = escape_sql(fake.job())[:30]
            f.write(f"INSERT INTO Customer (name, phone_number, address, birthday, national_id, profession) VALUES ('{name}', '{phone}', '{address}', '{birthday}', '{national_id}', '{profession}');\n")
        f.write("\n")

        # 6. Accounts (Initial/Opening Balances)
        for i in range(1, NUM_ACCOUNTS + 1):
            customer_id = random.randint(1, NUM_CUSTOMERS)
            branch_id = random.randint(1, len(alex_neighborhoods))
            type_id = random.randint(1, len(account_types))
            # Start balances sufficiently high so triggers processing seeded transactions don't drive them negative
            balance = round(random.uniform(25000.0, 150000.0), 2)
            f.write(f"INSERT INTO Account (customer_id, branch_id, type_id, balance) VALUES ({customer_id}, {branch_id}, {type_id}, {balance});\n")
        f.write("\n")

        f.write("-- ==========================================\n")
        f.write("-- 3. TRANSACTIONS & LOANS\n")
        f.write("-- ==========================================\n\n")

        # 7. Transactions
        statuses = ['accepted', 'rejected', 'pending']
        for _ in range(NUM_TRANSACTIONS):
            sender_id = random.randint(1, NUM_ACCOUNTS)
            receiver_id = random.randint(1, NUM_ACCOUNTS)
            while receiver_id == sender_id:
                receiver_id = random.randint(1, NUM_ACCOUNTS)
            
            # Generate date in the past year up to May 2026
            days_ago = random.randint(0, 365)
            trans_date = CURRENT_DATE - timedelta(days=days_ago)
            amount = round(random.uniform(10.0, 3000.0), 2)
            status = random.choices(statuses, weights=[0.8, 0.1, 0.1])[0]
            
            f.write(f"INSERT INTO Transactions (sender_id, receiver_id, transaction_time, amount, status) VALUES ({sender_id}, {receiver_id}, '{trans_date.strftime('%Y-%m-%d %H:%M:%S')}', {amount}, '{status}');\n")
        f.write("\n")

        # 8. Loans
        for i in range(1, NUM_LOANS + 1):
            customer_id = random.randint(1, NUM_CUSTOMERS)
            loan_type_id = random.randint(1, len(loan_types))
            
            principal = round(random.uniform(10000.0, 500000.0), 2)
            balance = round(principal * random.uniform(0.1, 0.9), 2) # They've paid some off
            
            days_ago = random.randint(30, 1000)
            orig_date = CURRENT_DATE - timedelta(days=days_ago)
            
            # Retrieve duration to calculate maturity
            duration_months = loan_types[loan_type_id - 1][3]
            maturity_date = orig_date + timedelta(days=duration_months * 30)
            status = random.choices(['Active', 'Closed', 'Defaulted'], weights=[0.85, 0.1, 0.05])[0]

            f.write(f"INSERT INTO Loan (CustomerID, LoanTypeID, PrincipalAmount, CurrentBalance, OriginationDate, MaturityDate, Status) VALUES ({customer_id}, {loan_type_id}, {principal}, {balance}, '{orig_date.strftime('%Y-%m-%d')}', '{maturity_date.strftime('%Y-%m-%d')}', '{status}');\n")
        f.write("\n")

        # 9. Loan Payments
        for loan_id in range(1, NUM_LOANS + 1):
            # Generate 1 to 12 past payments for each loan
            num_payments = random.randint(1, 12)
            for p in range(num_payments):
                pay_date = CURRENT_DATE - timedelta(days=random.randint(1, 300))
                total = round(random.uniform(200.0, 1500.0), 2)
                interest = round(total * random.uniform(0.2, 0.5), 2)
                principal = round(total - interest, 2)
                late_fee = 0.00 if random.random() > 0.1 else 50.00
                
                f.write(f"INSERT INTO LoanPayments (LoanID, PaymentDate, TotalAmountPaid, PrincipalPortion, InterestPortion, LateFeeAssessed) VALUES ({loan_id}, '{pay_date.strftime('%Y-%m-%d %H:%M:%S')}', {total}, {principal}, {interest}, {late_fee});\n")
                
    print("✅ Success! 'seed_bank_data.sql' has been generated.")

if __name__ == "__main__":
    generate_seed_file()
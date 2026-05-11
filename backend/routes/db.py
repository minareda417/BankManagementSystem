import mariadb
import sys

config = {
    'host': '127.0.0.1',
    'port': 3306,
    'user': 'user',
    'password': '123',
    'database': 'bank'
}

def get_connection():
    try:
        conn = mariadb.connect(**config)
        print("Successfully connected to MariaDB!")
        cur = conn.cursor()
        cur.execute("SELECT DATABASE();")
        result = cur.fetchone()
        print(f"Current database: {result[0]}")

    except mariadb.Error as e:
        print(f"Error connecting to MariaDB: {e}")
        sys.exit(1)

    finally:
        if 'conn' in locals():
            cur.close()
            conn.close()

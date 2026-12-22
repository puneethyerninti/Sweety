SELECT 'CREATE DATABASE sweety_test'
WHERE NOT EXISTS (SELECT FROM pg_database WHERE datname = 'sweety_test')\gexec

-- Shift Manager: create a dedicated MySQL user for the application.
-- Run this ONCE as the MySQL "root" user (for example in MySQL Workbench),
-- AFTER running schema.sql.
--
-- 1. Replace CHANGE_ME_PASSWORD below with your own password.
-- 2. Put the same password into backend/.env (DB_PASSWORD).

CREATE USER IF NOT EXISTS 'shift_user'@'localhost' IDENTIFIED BY 'CHANGE_ME_PASSWORD';

-- The user may work only with the shift_manager database, nothing else.
GRANT SELECT, INSERT, UPDATE, DELETE ON shift_manager.* TO 'shift_user'@'localhost';

FLUSH PRIVILEGES;

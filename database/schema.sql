-- Shift Manager: database schema
-- Run this file once to create the database and its tables.

CREATE DATABASE IF NOT EXISTS shift_manager
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE shift_manager;

-- ---------------------------------------------------------------
-- users: one row per registered person
-- ---------------------------------------------------------------
CREATE TABLE IF NOT EXISTS users (
  id            INT UNSIGNED  NOT NULL AUTO_INCREMENT,
  name          VARCHAR(60)   NOT NULL,
  email         VARCHAR(120)  NOT NULL,
  password_hash VARCHAR(255)  NOT NULL,   -- bcrypt hash, never the real password
  created_at    TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_users_email (email)       -- two users cannot share an email
) ENGINE=InnoDB;

-- ---------------------------------------------------------------
-- shifts: many shifts belong to one user (one-to-many)
-- ---------------------------------------------------------------
CREATE TABLE IF NOT EXISTS shifts (
  id               INT UNSIGNED  NOT NULL AUTO_INCREMENT,
  user_id          INT UNSIGNED  NOT NULL,
  shift_date       DATE          NOT NULL,           -- the day the shift STARTS
  start_time       TIME          NOT NULL,
  end_time         TIME          NOT NULL,           -- if earlier than start_time, the shift ends the next day
  hourly_rate      DECIMAL(8,2)  NOT NULL,           -- ILS per hour
  duration_minutes INT UNSIGNED  NOT NULL,           -- calculated by the backend
  base_earnings    DECIMAL(10,2) NOT NULL,           -- calculated by the backend (ILS)
  created_at       TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_shifts_user_date (user_id, shift_date),    -- speeds up "my shifts for a month"
  CONSTRAINT fk_shifts_user
    FOREIGN KEY (user_id) REFERENCES users (id)
    ON DELETE CASCADE                                -- deleting a user deletes their shifts
) ENGINE=InnoDB;

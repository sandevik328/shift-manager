const pool = require('../config/db');
const { validateShift, isValidMonth } = require('../utils/validators');
const { calculateDurationMinutes, calculateEarnings } = require('../utils/shiftCalculator');

const SHIFT_COLUMNS =
  'id, shift_date, start_time, end_time, hourly_rate, duration_minutes, base_earnings';

function roundToTwoDecimals(number) {
  return Math.round(number * 100) / 100;
}

function formatShift(row) {
  const startTime = row.start_time.slice(0, 5);
  const endTime = row.end_time.slice(0, 5);
  return {
    id: row.id,
    shiftDate: row.shift_date,
    startTime,
    endTime,
    endsNextDay: endTime < startTime,
    hourlyRate: Number(row.hourly_rate),
    durationMinutes: row.duration_minutes,
    durationHours: roundToTwoDecimals(row.duration_minutes / 60),
    baseEarnings: Number(row.base_earnings),
  };
}

function getMonthRange(month) {
  const [year, monthNumber] = month.split('-').map(Number);
  const nextYear = monthNumber === 12 ? year + 1 : year;
  const nextMonth = monthNumber === 12 ? 1 : monthNumber + 1;
  return {
    from: `${month}-01`,
    to: `${nextYear}-${String(nextMonth).padStart(2, '0')}-01`,
  };
}

function buildFilter(userId, month) {
  let where = 'user_id = ?';
  const params = [userId];

  if (month) {
    const { from, to } = getMonthRange(month);
    where += ' AND shift_date >= ? AND shift_date < ?';
    params.push(from, to);
  }
  return { where, params };
}

function parseShiftId(value) {
  return /^[1-9]\d{0,9}$/.test(value) ? Number(value) : null;
}

async function findShift(shiftId, userId) {
  const [rows] = await pool.execute(
    `SELECT ${SHIFT_COLUMNS} FROM shifts WHERE id = ? AND user_id = ?`,
    [shiftId, userId]
  );
  return rows.length > 0 ? formatShift(rows[0]) : null;
}

const INVALID_ID_RESPONSE = { message: 'Invalid shift id.' };
const NOT_FOUND_RESPONSE = { message: 'Shift not found.' };
const INVALID_MONTH_RESPONSE = { message: 'Month must be in YYYY-MM format.' };

async function getShifts(req, res, next) {
  try {
    const month = req.query.month || undefined;
    if (month !== undefined && !isValidMonth(month)) {
      return res.status(400).json(INVALID_MONTH_RESPONSE);
    }

    const { where, params } = buildFilter(req.user.id, month);
    const [rows] = await pool.execute(
      `SELECT ${SHIFT_COLUMNS} FROM shifts WHERE ${where}
       ORDER BY shift_date DESC, start_time DESC`,
      params
    );
    res.json({ shifts: rows.map(formatShift) });
  } catch (error) {
    next(error);
  }
}

async function getStats(req, res, next) {
  try {
    const month = req.query.month || undefined;
    if (month !== undefined && !isValidMonth(month)) {
      return res.status(400).json(INVALID_MONTH_RESPONSE);
    }

    const { where, params } = buildFilter(req.user.id, month);
    const [rows] = await pool.execute(
      `SELECT COUNT(*) AS total_shifts,
              COALESCE(SUM(duration_minutes), 0) AS total_minutes,
              COALESCE(SUM(base_earnings), 0) AS total_earnings
       FROM shifts WHERE ${where}`,
      params
    );

    const totalMinutes = Number(rows[0].total_minutes);
    res.json({
      stats: {
        totalShifts: Number(rows[0].total_shifts),
        totalMinutes,
        totalHours: roundToTwoDecimals(totalMinutes / 60),
        totalEarnings: roundToTwoDecimals(Number(rows[0].total_earnings)),
      },
    });
  } catch (error) {
    next(error);
  }
}

async function getShift(req, res, next) {
  try {
    const shiftId = parseShiftId(req.params.id);
    if (shiftId === null) {
      return res.status(400).json(INVALID_ID_RESPONSE);
    }

    const shift = await findShift(shiftId, req.user.id);
    if (!shift) {
      return res.status(404).json(NOT_FOUND_RESPONSE);
    }
    res.json({ shift });
  } catch (error) {
    next(error);
  }
}

async function createShift(req, res, next) {
  try {
    const { errors, data } = validateShift(req.body || {});
    if (errors.length > 0) {
      return res.status(400).json({ message: 'Validation failed', errors });
    }

    const durationMinutes = calculateDurationMinutes(data.startTime, data.endTime);
    const baseEarnings = calculateEarnings(durationMinutes, data.hourlyRate);

    const [result] = await pool.execute(
      `INSERT INTO shifts
         (user_id, shift_date, start_time, end_time, hourly_rate, duration_minutes, base_earnings)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [req.user.id, data.shiftDate, data.startTime, data.endTime, data.hourlyRate, durationMinutes, baseEarnings]
    );

    const shift = await findShift(result.insertId, req.user.id);
    res.status(201).json({ shift });
  } catch (error) {
    next(error);
  }
}

async function updateShift(req, res, next) {
  try {
    const shiftId = parseShiftId(req.params.id);
    if (shiftId === null) {
      return res.status(400).json(INVALID_ID_RESPONSE);
    }

    const { errors, data } = validateShift(req.body || {});
    if (errors.length > 0) {
      return res.status(400).json({ message: 'Validation failed', errors });
    }

    const durationMinutes = calculateDurationMinutes(data.startTime, data.endTime);
    const baseEarnings = calculateEarnings(durationMinutes, data.hourlyRate);

    const [result] = await pool.execute(
      `UPDATE shifts
       SET shift_date = ?, start_time = ?, end_time = ?, hourly_rate = ?,
           duration_minutes = ?, base_earnings = ?
       WHERE id = ? AND user_id = ?`,
      [data.shiftDate, data.startTime, data.endTime, data.hourlyRate, durationMinutes, baseEarnings, shiftId, req.user.id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json(NOT_FOUND_RESPONSE);
    }

    const shift = await findShift(shiftId, req.user.id);
    res.json({ shift });
  } catch (error) {
    next(error);
  }
}

async function deleteShift(req, res, next) {
  try {
    const shiftId = parseShiftId(req.params.id);
    if (shiftId === null) {
      return res.status(400).json(INVALID_ID_RESPONSE);
    }

    const [result] = await pool.execute(
      'DELETE FROM shifts WHERE id = ? AND user_id = ?',
      [shiftId, req.user.id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json(NOT_FOUND_RESPONSE);
    }
    res.json({ message: 'Shift deleted.' });
  } catch (error) {
    next(error);
  }
}

module.exports = { getShifts, getStats, getShift, createShift, updateShift, deleteShift };

// Last line of defence: catches errors that nobody handled
// and always answers with clean JSON (never a crash or a stack trace).

function notFoundHandler(req, res) {
  res.status(404).json({ message: 'Route not found.' });
}

// Express recognises an error handler by its 4 parameters
function errorHandler(error, req, res, next) {
  if (error.type === 'entity.parse.failed') {
    return res.status(400).json({ message: 'Invalid JSON in request body.' });
  }
  if (error.type === 'entity.too.large') {
    return res.status(413).json({ message: 'Request body is too large.' });
  }
  // Other mistakes in the request itself (for example an unsupported charset)
  // already carry a 4xx status: it is the client's error, not the server's.
  if (error.status >= 400 && error.status < 500) {
    return res.status(error.status).json({ message: 'Invalid request.' });
  }

  console.error(error); // full details only in the server console
  res.status(500).json({ message: 'Something went wrong on the server.' });
}

module.exports = { notFoundHandler, errorHandler };

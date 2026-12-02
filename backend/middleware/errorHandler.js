function notFoundHandler(req, res) {
  res.status(404).json({ message: 'Route not found.' });
}

function errorHandler(error, req, res, next) {
  if (error.type === 'entity.parse.failed') {
    return res.status(400).json({ message: 'Invalid JSON in request body.' });
  }
  if (error.type === 'entity.too.large') {
    return res.status(413).json({ message: 'Request body is too large.' });
  }
  if (error.status >= 400 && error.status < 500) {
    return res.status(error.status).json({ message: 'Invalid request.' });
  }

  console.error(error);
  res.status(500).json({ message: 'Something went wrong on the server.' });
}

module.exports = { notFoundHandler, errorHandler };

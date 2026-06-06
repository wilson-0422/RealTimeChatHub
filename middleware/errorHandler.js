function errorHandler(err, req, res, _next) {
  console.error(`[ERROR] ${new Date().toISOString()} - ${err.message}`)
  console.error(err.stack)

  const statusCode = err.statusCode || 500
  const message = err.message || '服务器内部错误'

  res.status(statusCode).json({
    error: message,
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
  })
}

function asyncHandler(fn) {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next)
  }
}

module.exports = { errorHandler, asyncHandler }

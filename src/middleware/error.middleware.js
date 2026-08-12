const errorHandler = (err, req, res, next) => {
  const status = err.status || 500;
  const message = err.message || "Internal Server Error";

  console.error("[errorHandler] Status:", status);
  console.error("[errorHandler] Message:", message);
  console.error("[errorHandler] Stack:", err.stack);

  return res.status(status).json({
    success: false,
    message,
    ...(process.env.NODE_ENV === "development" && { stack: err.stack }),
  });
};

export default errorHandler;

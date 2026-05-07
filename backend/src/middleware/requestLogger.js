export const requestLogger = (req, _res, next) => {
  req.requestId = `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
  next();
};

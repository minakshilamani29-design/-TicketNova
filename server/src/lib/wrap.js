export const wrap = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);

export const send = (res, data, status = 200) => res.status(status).json({ data });

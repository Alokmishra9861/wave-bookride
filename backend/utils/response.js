export function sendSuccess(res, data = {}, message = "") {
  res.json({ success: true, message, data });
}

export function sendCreated(res, data = {}, message = "") {
  res.status(201).json({ success: true, message, data });
}

export function sendError(res, status = 500, message = "Error") {
  res.status(status).json({ success: false, message });
}

export default { sendSuccess, sendCreated, sendError };

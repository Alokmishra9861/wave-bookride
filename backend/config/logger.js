const prefix = "[backend]";
const wrap =
  (fn, level) =>
  (...args) =>
    fn(prefix, level, ...args);

const logger = {
  info: (...args) => console.log(prefix, "INFO", ...args),
  warn: (...args) => console.warn(prefix, "WARN", ...args),
  error: (...args) => console.error(prefix, "ERROR", ...args),
  debug: (...args) => console.debug(prefix, "DEBUG", ...args),
};

export default logger;

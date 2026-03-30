// utils/logger.js

const { createLogger, format, transports } = require("winston");

const logger = createLogger({
  level: "info",

  format: format.combine(
    format.timestamp({ format: "YYYY-MM-DD HH:mm:ss" }),
    format.printf(({ level, message, timestamp }) => {
      return `[${timestamp}] ${level.toUpperCase()}: ${message}`;
    })
  ),

  transports: [
    // Console logs
    new transports.Console(),

    // Error logs file
    new transports.File({
      filename: "logs/error.log",
      level: "error",
    }),

    // All logs file
    new transports.File({
      filename: "logs/combined.log",
    }),
  ],
});

module.exports = logger;
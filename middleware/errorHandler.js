const logger = require('../config/logger');

module.exports = (err, req, res, next) => {
  logger.error(err.stack || err.message);
  if (req.accepts('html')) {
    res.status(500).render('error', { message: 'Something went wrong' });
  } else {
    res.status(500).json({ error: 'Internal Server Error' });
  }
};
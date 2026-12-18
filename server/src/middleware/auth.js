const jwt = require("jsonwebtoken");

function authenticate(req, res, next) {
  const authorization = req.headers.authorization;

  if (!authorization?.startsWith("Bearer ")) {
    return res.status(401).json({ error: "Login je potreban." });
  }

  try {
    req.user = jwt.verify(
      authorization.slice(7),
      process.env.JWT_SECRET
    );
    next();
  } catch {
    res.status(401).json({ error: "Token nije valjan ili je istekao." });
  }
}

module.exports = authenticate;

const express = require("express");

const verifyTurnstile = require("../middleware/turnstile.middleware");

const { register, login, getMe } = require("../controllers/auth.controller");

const authenticate = require("../middleware/auth.middleware");

const router = express.Router();

router.post("/register", verifyTurnstile, register);
router.post("/login", login);

// Profil de l'utilisateur connecté
router.get("/me", authenticate, getMe);

module.exports = router;

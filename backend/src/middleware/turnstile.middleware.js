
const verifyTurnstile = async (req, res, next) => {
  const secret = process.env.TURNSTILE_SECRET;
  const token = req.body?.turnstileToken;

  const allowedHostnames = (process.env.TURNSTILE_HOSTNAMES || "")
    .split(",")
    .map((hostname) => hostname.trim().toLowerCase())
    .filter(Boolean);

  if (!secret || allowedHostnames.length === 0) {
    console.error("Configuration Turnstile manquante.");

    return res.status(503).json({
      message: "Le service de vérification est temporairement indisponible.",
    });
  }

  if (!token || typeof token !== "string") {
    return res.status(400).json({
      message: "Veuillez effectuer la vérification anti-robot.",
    });
  }

  try {
    const response = await fetch(
      "https://challenges.cloudflare.com/turnstile/v0/siteverify",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: new URLSearchParams({
          secret,
          response: token,
        }),
        signal: AbortSignal.timeout(10000),
      }
    );

    if (!response.ok) {
      throw new Error("Erreur de communication avec Cloudflare.");
    }

    const result = await response.json();

    const hostname = String(result.hostname || "").toLowerCase();

    if (
      !result.success ||
      result.action !== "register" ||
      !allowedHostnames.includes(hostname)
    ) {
      return res.status(403).json({
        message: "La vérification anti-robot a échoué. Réessayez.",
      });
    }

    next();
  } catch (error) {
    console.error("Erreur Turnstile :", error.message);

    return res.status(503).json({
      message: "Impossible de vérifier le CAPTCHA. Réessayez.",
    });
  }
};

module.exports = verifyTurnstile;

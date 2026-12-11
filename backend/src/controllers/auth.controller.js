const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const prisma = require("../lib/prisma");

const relationsUtilisateur = {
  laboratoire: {
    select: {
      id: true,
      nom: true,
      description: true,
      statut: true,
      institution: {
        select: {
          id: true,
          nom: true,
          adresse: true,
          image: true,
        },
      },
    },
  },
  laboratoireDirige: {
    select: {
      id: true,
      nom: true,
    },
  },
};

const selectUtilisateurPublic = {
  id: true,
  nom: true,
  prenom: true,
  email: true,
  grade: true,
  telephone: true,
  role: true,
  statutCompte: true,
  laboratoireId: true,
  laboratoire: {
    select: {
      id: true,
      nom: true,
      description: true,
      statut: true,
      institution: {
        select: {
          id: true,
          nom: true,
          adresse: true,
          image: true,
        },
      },
    },
  },
  laboratoireDirige: {
    select: {
      id: true,
      nom: true,
    },
  },
  dateInscription: true,
};

const register = async (req, res) => {
  try {
    const { nom, prenom, email, motDePasse, laboratoireId } = req.body;

    if (!nom || !prenom || !email || !motDePasse) {
      return res.status(400).json({
        message: "Nom, prénom, email et mot de passe sont obligatoires",
      });
    }

    const utilisateurExiste = await prisma.utilisateur.findUnique({
      where: { email },
    });

    if (utilisateurExiste) {
      return res.status(409).json({
        message: "Cette adresse email est déjà utilisée",
      });
    }

    let laboratoire = null;

    if (laboratoireId !== undefined && laboratoireId !== null) {
      laboratoire = await prisma.laboratoire.findUnique({
        where: { id: Number(laboratoireId) },
      });

      if (!laboratoire) {
        return res.status(404).json({
          message: "Laboratoire introuvable",
        });
      }

      if (laboratoire.statut !== "VALIDE") {
        return res.status(400).json({
          message: "Ce laboratoire n'est pas encore validé",
        });
      }
    }

    const motDePasseHash = await bcrypt.hash(motDePasse, 10);

    const utilisateur = await prisma.utilisateur.create({
      data: {
        nom,
        prenom,
        email,
        motDePasse: motDePasseHash,
        laboratoireId: laboratoire ? laboratoire.id : null,
        role: "CHERCHEUR",
        statutCompte: "EN_ATTENTE",
      },
      select: selectUtilisateurPublic,
    });

    return res.status(201).json({
      message: laboratoire
        ? "Inscription réussie. Votre compte est en attente de validation."
        : "Inscription réussie sans laboratoire. Votre compte est en attente de validation.",
      utilisateur,
    });
  } catch (error) {
    console.error("Erreur register :", error);

    return res.status(500).json({
      message: "Erreur interne du serveur",
    });
  }
};

const login = async (req, res) => {
  try {
    const { email, motDePasse } = req.body;

    if (!email || !motDePasse) {
      return res.status(400).json({
        message: "Email et mot de passe sont obligatoires",
      });
    }

    const utilisateur = await prisma.utilisateur.findUnique({
      where: { email },
      include: relationsUtilisateur,
    });

    if (!utilisateur) {
      return res.status(401).json({
        message: "Email ou mot de passe incorrect",
      });
    }

    if (utilisateur.statutCompte !== "VALIDE") {
      if (utilisateur.statutCompte === "EN_ATTENTE") {
        return res.status(403).json({
          message: "Votre compte est encore en attente de validation",
        });
      }

      if (utilisateur.statutCompte === "BLOQUE") {
        return res.status(403).json({
          message: "Votre compte est bloqué",
        });
      }

      return res.status(403).json({
        message: "Votre compte n'est pas autorisé à se connecter",
      });
    }

    const motDePasseCorrect = await bcrypt.compare(
      motDePasse,
      utilisateur.motDePasse,
    );

    if (!motDePasseCorrect) {
      return res.status(401).json({
        message: "Email ou mot de passe incorrect",
      });
    }

    const token = jwt.sign(
      {
        id: utilisateur.id,
        role: utilisateur.role,
      },
      process.env.JWT_SECRET,
      {
        expiresIn: "1d",
      },
    );

    const utilisateurPublic = {
      id: utilisateur.id,
      nom: utilisateur.nom,
      prenom: utilisateur.prenom,
      email: utilisateur.email,
      grade: utilisateur.grade,
      telephone: utilisateur.telephone,
      role: utilisateur.role,
      statutCompte: utilisateur.statutCompte,
      laboratoireId: utilisateur.laboratoireId,
      laboratoire: utilisateur.laboratoire,
      laboratoireDirige: utilisateur.laboratoireDirige,
      dateInscription: utilisateur.dateInscription,
    };

    return res.status(200).json({
      message: "Connexion réussie",
      token,
      utilisateur: utilisateurPublic,
    });
  } catch (error) {
    console.error("Erreur login :", error);

    return res.status(500).json({
      message: "Erreur interne du serveur",
    });
  }
};

// Récupérer les informations de l'utilisateur connecté
const getMe = async (req, res) => {
  try {
    const utilisateur = await prisma.utilisateur.findUnique({
      where: { id: req.user.id },
      select: selectUtilisateurPublic,
    });

    if (!utilisateur) {
      return res.status(404).json({
        message: "Utilisateur introuvable",
      });
    }

    if (utilisateur.statutCompte !== "VALIDE") {
      return res.status(403).json({
        message: "Votre compte n'est plus autorisé à se connecter",
      });
    }

    return res.status(200).json({ utilisateur });
  } catch (error) {
    console.error("Erreur getMe :", error);

    return res.status(500).json({
      message: "Impossible de récupérer votre profil",
    });
  }
};

module.exports = {
  register,
  login,
  getMe,
};

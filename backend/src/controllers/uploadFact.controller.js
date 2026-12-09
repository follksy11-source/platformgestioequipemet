const prisma = require('../lib/prisma');
const { uploadToStorage, deleteFromStorage } = require('../lib/storage');

const uploadModele3DFact = async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) return res.status(400).json({ message: 'ID du Fact invalide.' });
    const fact = await prisma.fact.findUnique({ where: { id } });
    if (!fact) return res.status(404).json({ message: 'Fact introuvable.' });
    if (!req.file) return res.status(400).json({ message: 'Aucun modèle 3D fourni.' });

    const newUrl = await uploadToStorage(req.file, 'models/facts');
    try {
      const factMisAJour = await prisma.fact.update({
        where: { id }, data: { modele3D: newUrl }, include: { categorie: true },
      });
      if (fact.modele3D) {
        try { await deleteFromStorage(fact.modele3D); }
        catch (error) { console.error('Nettoyage ancien modèle Supabase impossible:', error.message); }
      }
      return res.json({ message: 'Modèle 3D du Fact ajouté avec succès.', fact: factMisAJour });
    } catch (error) {
      try { await deleteFromStorage(newUrl); } catch (cleanupError) { console.error(cleanupError.message); }
      throw error;
    }
  } catch (error) {
    console.error('Erreur uploadModele3DFact:', error);
    return res.status(500).json({ message: 'Erreur lors de l’upload du modèle 3D.' });
  }
};

const deleteModele3DFact = async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) return res.status(400).json({ message: 'ID du Fact invalide.' });
    const fact = await prisma.fact.findUnique({ where: { id } });
    if (!fact) return res.status(404).json({ message: 'Fact introuvable.' });
    if (!fact.modele3D) return res.status(404).json({ message: 'Ce Fact n’a pas de modèle 3D.' });

    const factMisAJour = await prisma.fact.update({ where: { id }, data: { modele3D: null }, include: { categorie: true } });
    try { await deleteFromStorage(fact.modele3D); }
    catch (error) { console.error('Suppression modèle Supabase impossible:', error.message); }
    return res.json({ message: 'Modèle 3D supprimé avec succès.', fact: factMisAJour });
  } catch (error) {
    console.error('Erreur deleteModele3DFact:', error);
    return res.status(500).json({ message: 'Erreur lors de la suppression du modèle 3D.' });
  }
};

module.exports = { uploadModele3DFact, deleteModele3DFact };

const prisma = require('../lib/prisma');
const { uploadToStorage, deleteFromStorage } = require('../lib/storage');

async function verifierAutorisationEquipement(req, equipementId) {
  const equipement = await prisma.equipement.findUnique({ where: { id: equipementId } });
  if (!equipement) return { autorise: false, status: 404, message: 'Équipement introuvable.' };
  if (req.user.role === 'ADMINISTRATEUR') return { autorise: true, equipement };
  if (req.user.role === 'RESPONSABLE_EQUIPEMENT' && equipement.responsableId === req.user.id) return { autorise: true, equipement };
  return { autorise: false, status: 403, message: 'Vous n’êtes pas autorisé à modifier cet équipement.' };
}

async function uploadEquipementFile(req, res, field, folder, missingMessage, successMessage) {
  const equipementId = Number(req.params.id);
  if (!Number.isInteger(equipementId)) return res.status(400).json({ message: 'ID d’équipement invalide.' });
  const verification = await verifierAutorisationEquipement(req, equipementId);
  if (!verification.autorise) return res.status(verification.status).json({ message: verification.message });
  if (!req.file) return res.status(400).json({ message: missingMessage });

  const oldUrl = verification.equipement[field];
  const newUrl = await uploadToStorage(req.file, folder);
  try {
    const equipement = await prisma.equipement.update({ where: { id: equipementId }, data: { [field]: newUrl } });
    if (oldUrl) {
      try { await deleteFromStorage(oldUrl); }
      catch (cleanupError) { console.error('Nettoyage ancien fichier Supabase impossible:', cleanupError.message); }
    }
    return res.status(200).json({ message: successMessage, data: equipement });
  } catch (error) {
    try { await deleteFromStorage(newUrl); } catch (cleanupError) { console.error('Nettoyage fichier non associé impossible:', cleanupError.message); }
    throw error;
  }
}

async function deleteEquipementFile(req, res, field, missingMessage, successMessage) {
  const equipementId = Number(req.params.id);
  if (!Number.isInteger(equipementId)) return res.status(400).json({ message: 'ID d’équipement invalide.' });
  const verification = await verifierAutorisationEquipement(req, equipementId);
  if (!verification.autorise) return res.status(verification.status).json({ message: verification.message });
  const oldUrl = verification.equipement[field];
  if (!oldUrl) return res.status(404).json({ message: missingMessage });
  const equipement = await prisma.equipement.update({ where: { id: equipementId }, data: { [field]: null } });
  try { await deleteFromStorage(oldUrl); }
  catch (error) { console.error('Suppression objet Supabase impossible:', error.message); }
  return res.status(200).json({ message: successMessage, data: equipement });
}

const uploadPhoto = async (req, res) => {
  try { return await uploadEquipementFile(req, res, 'photo', 'images/equipements', 'Aucune image envoyée.', 'Photo de l’équipement enregistrée avec succès.'); }
  catch (error) { console.error('Erreur upload photo:', error); return res.status(500).json({ message: 'Erreur serveur lors de l’upload de la photo.' }); }
};
const deletePhoto = async (req, res) => {
  try { return await deleteEquipementFile(req, res, 'photo', 'Cet équipement n’a pas de photo.', 'Photo supprimée avec succès.'); }
  catch (error) { console.error('Erreur suppression photo:', error); return res.status(500).json({ message: 'Erreur serveur lors de la suppression de la photo.' }); }
};
const uploadModele3D = async (req, res) => {
  try { return await uploadEquipementFile(req, res, 'modele3D', 'models/equipements', 'Aucun modèle 3D envoyé.', 'Modèle 3D enregistré avec succès.'); }
  catch (error) { console.error('Erreur upload modèle 3D:', error); return res.status(500).json({ message: 'Erreur serveur lors de l’upload du modèle 3D.' }); }
};
const deleteModele3D = async (req, res) => {
  try { return await deleteEquipementFile(req, res, 'modele3D', 'Cet équipement n’a pas de modèle 3D.', 'Modèle 3D supprimé avec succès.'); }
  catch (error) { console.error('Erreur suppression modèle 3D:', error); return res.status(500).json({ message: 'Erreur serveur lors de la suppression du modèle 3D.' }); }
};

module.exports = { uploadPhoto, deletePhoto, uploadModele3D, deleteModele3D };

const prisma = require('../lib/prisma');
const { uploadToStorage, deleteFromStorage } = require('../lib/storage');

async function uploadStructureImage(req, res, { model, idField, folder, label }) {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) return res.status(400).json({ message: `ID ${label.toLowerCase()} invalide.` });
  const record = await prisma[model].findUnique({ where: { id } });
  if (!record) return res.status(404).json({ message: `${label} introuvable.` });
  if (!req.file) return res.status(400).json({ message: 'Aucune image envoyée.' });

  const newUrl = await uploadToStorage(req.file, folder);
  try {
    const updated = await prisma[model].update({ where: { id }, data: { image: newUrl } });
    if (record.image) {
      try { await deleteFromStorage(record.image); }
      catch (error) { console.error('Nettoyage ancienne image Supabase impossible:', error.message); }
    }
    return res.status(200).json({ message: `Image ${label.toLowerCase()} enregistrée avec succès.`, data: updated });
  } catch (error) {
    try { await deleteFromStorage(newUrl); } catch (cleanupError) { console.error(cleanupError.message); }
    throw error;
  }
}

async function deleteStructureImage(req, res, { model, label }) {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) return res.status(400).json({ message: `ID ${label.toLowerCase()} invalide.` });
  const record = await prisma[model].findUnique({ where: { id } });
  if (!record) return res.status(404).json({ message: `${label} introuvable.` });
  if (!record.image) return res.status(404).json({ message: `${label} n’a pas d’image.` });
  const updated = await prisma[model].update({ where: { id }, data: { image: null } });
  try { await deleteFromStorage(record.image); }
  catch (error) { console.error('Suppression image Supabase impossible:', error.message); }
  return res.status(200).json({ message: `Image ${label.toLowerCase()} supprimée avec succès.`, data: updated });
}

const uploadImageInstitution = async (req, res) => {
  try { return await uploadStructureImage(req, res, { model: 'institution', folder: 'images/institutions', label: 'Institution' }); }
  catch (error) { console.error('Erreur upload image institution:', error); return res.status(500).json({ message: 'Erreur serveur lors de l’upload de l’image.' }); }
};
const deleteImageInstitution = async (req, res) => {
  try { return await deleteStructureImage(req, res, { model: 'institution', label: 'Institution' }); }
  catch (error) { console.error('Erreur suppression image institution:', error); return res.status(500).json({ message: 'Erreur serveur.' }); }
};
const uploadImageLaboratoire = async (req, res) => {
  try { return await uploadStructureImage(req, res, { model: 'laboratoire', folder: 'images/laboratoires', label: 'Laboratoire' }); }
  catch (error) { console.error('Erreur upload image laboratoire:', error); return res.status(500).json({ message: 'Erreur serveur lors de l’upload de l’image.' }); }
};
const deleteImageLaboratoire = async (req, res) => {
  try { return await deleteStructureImage(req, res, { model: 'laboratoire', label: 'Laboratoire' }); }
  catch (error) { console.error('Erreur suppression image laboratoire:', error); return res.status(500).json({ message: 'Erreur serveur.' }); }
};

module.exports = { uploadImageInstitution, deleteImageInstitution, uploadImageLaboratoire, deleteImageLaboratoire };

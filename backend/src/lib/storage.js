require('dotenv').config();
const { createClient } = require('@supabase/supabase-js');
const { randomUUID } = require('crypto');
const path = require('path');

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const bucket = process.env.SUPABASE_BUCKET || 'aiea-equipements';

if (!supabaseUrl || !supabaseKey) {
  throw new Error('Configuration Supabase manquante : SUPABASE_URL et SUPABASE_SERVICE_ROLE_KEY sont obligatoires.');
}

const supabase = createClient(supabaseUrl, supabaseKey, {
  auth: { persistSession: false, autoRefreshToken: false },
});

function getContentType(file) {
  if (file.mimetype && file.mimetype !== 'application/octet-stream') return file.mimetype;
  const ext = path.extname(file.originalname).toLowerCase();
  const types = {
    '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png',
    '.webp': 'image/webp', '.glb': 'model/gltf-binary', '.gltf': 'model/gltf+json',
  };
  return types[ext] || 'application/octet-stream';
}

async function uploadToStorage(file, folder) {
  if (!file?.buffer) throw new Error('Fichier uploadé invalide ou buffer absent.');
  const ext = path.extname(file.originalname).toLowerCase();
  const objectPath = `${folder}/${randomUUID()}${ext}`;
  const { error } = await supabase.storage.from(bucket).upload(objectPath, file.buffer, {
    contentType: getContentType(file),
    cacheControl: '3600',
    upsert: false,
  });
  if (error) throw error;
  const { data } = supabase.storage.from(bucket).getPublicUrl(objectPath);
  if (!data?.publicUrl) throw new Error('Impossible de générer l’URL publique du fichier.');
  return data.publicUrl;
}

// Ne supprime que les objets appartenant à notre bucket Supabase.
// Les anciennes URL /uploads/... et les URL externes sont ignorées.
async function deleteFromStorage(fileUrl) {
  if (!fileUrl || !supabaseUrl) return;
  let parsed;
  try { parsed = new URL(fileUrl); } catch { return; }
  if (parsed.origin !== new URL(supabaseUrl).origin) return;

  const marker = `/storage/v1/object/public/${bucket}/`;
  const index = parsed.pathname.indexOf(marker);
  if (index === -1) return;
  const objectPath = decodeURIComponent(parsed.pathname.slice(index + marker.length));
  if (!objectPath) return;

  const { error } = await supabase.storage.from(bucket).remove([objectPath]);
  if (error) throw error;
}

module.exports = { uploadToStorage, deleteFromStorage };

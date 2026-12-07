import { useState, useRef } from "react";
import { ImagePlus, Trash2, UploadCloud } from "lucide-react";
import { uploadsApi, mediaUrl } from "../services/api";
import Spinner from "./Spinner";

const MAX_SIZE = 10 * 1024 * 1024;
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];

export default function PhotoUpload({ resource, resourceId, currentPhoto, onChange }) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const inputRef = useRef(null);

  async function handleFile(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    setError("");
    if (!ALLOWED_TYPES.includes(file.type)) {
      setError("Format non accepté. Choisissez une image JPG, PNG ou WebP.");
      event.target.value = "";
      return;
    }
    if (file.size > MAX_SIZE) {
      setError("Le fichier dépasse la limite de 10 Mo.");
      event.target.value = "";
      return;
    }
    setUploading(true);
    try {
      const response = await uploadsApi.uploadPhoto(resource, resourceId, file);
      onChange(response?.data?.photo ?? response?.photo ?? null);
    } catch (err) {
      setError(err?.message || "Le téléversement a échoué. Réessayez.");
    } finally {
      setUploading(false);
      event.target.value = "";
    }
  }

  async function handleDelete() {
    if (!window.confirm("Supprimer cette photo ?")) return;
    setError("");
    setUploading(true);
    try {
      const response = await uploadsApi.deletePhoto(resource, resourceId);
      onChange(response?.data?.photo ?? response?.photo ?? null);
    } catch (err) {
      setError(err?.message || "La suppression a échoué.");
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="upload-field">
      <div className="upload-field-heading"><strong>Photo</strong><span>JPG, PNG ou WebP · 10 Mo maximum</span></div>
      {currentPhoto ? (
        <div className="upload-preview">
          <img src={mediaUrl(currentPhoto)} alt="Aperçu du fichier envoyé" />
          <div className="upload-preview-actions">
            <button type="button" onClick={() => inputRef.current?.click()} disabled={uploading}><ImagePlus size={15} /> Remplacer</button>
            <button type="button" className="danger" onClick={handleDelete} disabled={uploading}><Trash2 size={15} /> Supprimer</button>
          </div>
        </div>
      ) : (
        <button type="button" className="upload-dropzone" onClick={() => inputRef.current?.click()} disabled={uploading}>
          {uploading ? <Spinner className="h-5 w-5" /> : <UploadCloud size={23} />}
          <strong>{uploading ? "Envoi en cours…" : "Ajouter une image"}</strong>
          <span>Parcourez vos fichiers pour sélectionner une photo.</span>
        </button>
      )}
      <input ref={inputRef} type="file" accept="image/jpeg,image/png,image/webp" onChange={handleFile} className="sr-only" />
      {uploading && <div className="upload-progress"><span /></div>}
      {error && <p className="upload-error" role="alert">{error}</p>}
    </div>
  );
}

import { MapContainer, TileLayer, CircleMarker, Popup } from "react-leaflet";
import "leaflet/dist/leaflet.css";

export default function EquipmentLocationMap({ laboratoire }) {
  const latitude = Number(laboratoire?.latitude);
  const longitude = Number(laboratoire?.longitude);

  const hasCoordinates =
    laboratoire?.latitude !== null &&
    laboratoire?.latitude !== undefined &&
    laboratoire?.longitude !== null &&
    laboratoire?.longitude !== undefined &&
    Number.isFinite(latitude) &&
    Number.isFinite(longitude) &&
    latitude >= -90 &&
    latitude <= 90 &&
    longitude >= -180 &&
    longitude <= 180;

  if (!hasCoordinates) return null;

  const googleMapsUrl = `https://www.google.com/maps?q=${latitude},${longitude}`;

  return (
    <section className="mt-8 border-t border-line pt-6">
      <h2 className="font-display text-lg text-ink">
        Localisation de l'équipement
      </h2>

      <p className="mt-1 text-sm text-ink/60">
        Laboratoire : {laboratoire.nom}
      </p>

      {laboratoire.localisation && (
        <p className="mt-1 text-sm text-ink/60">{laboratoire.localisation}</p>
      )}

      <div className="mt-4 h-72 overflow-hidden border border-line">
        <MapContainer
          center={[latitude, longitude]}
          zoom={16}
          scrollWheelZoom={false}
          style={{ height: "100%", width: "100%" }}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          <CircleMarker
            center={[latitude, longitude]}
            radius={10}
            pathOptions={{
              color: "#0891b2",
              fillColor: "#06b6d4",
              fillOpacity: 0.85,
            }}
          >
            <Popup>{laboratoire.nom}</Popup>
          </CircleMarker>
        </MapContainer>
      </div>

      <a
        href={googleMapsUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-3 inline-flex text-sm font-medium text-primary hover:underline"
      >
        Ouvrir dans Google Maps ↗
      </a>
    </section>
  );
}

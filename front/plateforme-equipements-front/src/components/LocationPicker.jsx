import { useState } from "react";
import {
  MapContainer,
  TileLayer,
  CircleMarker,
  Popup,
  useMapEvents,
} from "react-leaflet";
import "leaflet/dist/leaflet.css";

const DEFAULT_CENTER = [6.1725, 1.2314]; // Lomé, Togo

function MapClick({ onSelect }) {
  useMapEvents({
    click(event) {
      onSelect({
        latitude: Number(event.latlng.lat.toFixed(6)),
        longitude: Number(event.latlng.lng.toFixed(6)),
      });
    },
  });

  return null;
}

export default function LocationPicker({ latitude, longitude, onChange }) {
  const hasCoordinates =
    latitude !== "" &&
    longitude !== "" &&
    latitude !== null &&
    longitude !== null &&
    Number.isFinite(Number(latitude)) &&
    Number.isFinite(Number(longitude));

  const position = hasCoordinates
    ? [Number(latitude), Number(longitude)]
    : DEFAULT_CENTER;

  // Permet de recentrer la carte après une sélection.
  const [mapKey, setMapKey] = useState(0);

  function handleSelect(coords) {
    onChange(coords);
    setMapKey((key) => key + 1);
  }

  function clearLocation() {
    onChange({ latitude: "", longitude: "" });
    setMapKey((key) => key + 1);
  }

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between gap-2">
        <span className="text-sm font-medium text-ink/80">
          Position sur la carte
        </span>

        {hasCoordinates && (
          <button
            type="button"
            onClick={clearLocation}
            className="text-xs text-status-panne hover:underline"
          >
            Effacer la position
          </button>
        )}
      </div>

      <p className="text-xs text-ink/50">
        Cliquez sur la carte pour choisir l'emplacement. Cette information est
        facultative.
      </p>

      <div className="h-64 overflow-hidden border border-line">
        <MapContainer
          key={mapKey}
          center={position}
          zoom={hasCoordinates ? 16 : 7}
          scrollWheelZoom
          style={{ height: "100%", width: "100%" }}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          <MapClick onSelect={handleSelect} />

          {hasCoordinates && (
            <CircleMarker
              center={position}
              radius={9}
              pathOptions={{
                color: "#0891b2",
                fillColor: "#06b6d4",
                fillOpacity: 0.8,
              }}
            >
              <Popup>Emplacement sélectionné</Popup>
            </CircleMarker>
          )}
        </MapContainer>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <label className="flex flex-col gap-1">
          <span className="text-xs text-ink/60">Latitude</span>
          <input
            type="number"
            step="any"
            value={latitude ?? ""}
            onChange={(e) =>
              onChange({
                latitude: e.target.value,
                longitude: longitude ?? "",
              })
            }
            placeholder="Ex : 6.1725"
            className="border border-line bg-paper px-3 py-2 text-sm"
          />
        </label>

        <label className="flex flex-col gap-1">
          <span className="text-xs text-ink/60">Longitude</span>
          <input
            type="number"
            step="any"
            value={longitude ?? ""}
            onChange={(e) =>
              onChange({
                latitude: latitude ?? "",
                longitude: e.target.value,
              })
            }
            placeholder="Ex : 1.2314"
            className="border border-line bg-paper px-3 py-2 text-sm"
          />
        </label>
      </div>
    </div>
  );
}

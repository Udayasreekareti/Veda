import React, { useState } from "react";
import { MapContainer, TileLayer, Polygon, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

const FitPolygon = ({ coordinates }) => {
  const map = useMap();
  const bounds = L.latLngBounds(coordinates);
  map.fitBounds(bounds, { padding: [20, 20] });
  return null;
};

export default function ZoneDetails({ data }) {
  const [showCoords, setShowCoords] = useState(false);

  const polygonCoords = data?.GEOMETRY?.coordinates?.[0]?.map(([lng, lat]) => [lat, lng]) || [];

  const statusMap = {
    1: "Inactive",
    2: "Active",
    3: "Deleted",
  };

  return (
    <div className="bg-white w-full max-w-4xl rounded-xl p-4 shadow-xl space-y-6 relative border border-gray-200">
      <div className="flex flex-col lg:flex-row justify-between gap-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm w-full">
          <div>
            <p className="text-gray-500">City</p>
            <p className="font-medium text-gray-900">{data.CITY}</p>
          </div>
          <div>
            <p className="text-gray-500">State</p>
            <p className="font-medium text-gray-900">{data.STATE}</p>
          </div>
          <div>
            <p className="text-gray-500">Area</p>
            <p className="font-medium text-gray-900">{data.AREA} km²</p>
          </div>
          <div>
            <p className="text-gray-500">Zone Type</p>
            <p className="font-medium text-gray-900">{data.ZONE_TYPE || data.data_TYPE}</p>
          </div>
          <div>
            <p className="text-gray-500">Status</p>
            <p className="font-medium text-gray-900">{statusMap[data.STATUS] || "Unknown"}</p>
          </div>
          <div>
            <p className="text-gray-500">Created On</p>
            <p className="font-medium text-gray-900">{new Date(data.CREATED_ON).toLocaleString()}</p>
          </div>
          <div>
            <p className="text-gray-500">Updated On</p>
            <p className="font-medium text-gray-900">{new Date(data.UPDATED_ON).toLocaleString()}</p>
          </div>
        </div>

        {/* Right Panel - Preview Map */}
        <div className="lg:w-[40%] w-full border-l pl-5 border-gray-100">
          <p className="text-gray-700 font-semibold mb-2">Zone Preview Map:</p>
          <div className="h-64 w-full rounded-lg overflow-hidden border border-gray-200">
            <MapContainer
              style={{ height: "100%", width: "100%" }}
              center={polygonCoords[0] || [17.385, 78.4867]}
              zoom={12}
              scrollWheelZoom={false}
              dragging={false}
              doubleClickZoom={false}
              zoomControl={false}
              attributionControl={false}
            >
              <TileLayer
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                attribution="© OpenStreetMap contributors"
              />
              <Polygon
                positions={polygonCoords}
                pathOptions={{ color: "#1D4ED8", weight: 2 }}
              />
              <FitPolygon coordinates={polygonCoords} />
            </MapContainer>
          </div>
        </div>
      </div>

      {/* Coordinates */}
      <div className="border-t border-gray-200 pt-4">
        <div className="flex items-center justify-between cursor-pointer" onClick={() => setShowCoords(!showCoords)}>
          <p className="text-gray-600 font-semibold">Coordinates ({polygonCoords.length})</p>
          <button className="text-sm text-blue-600 hover:underline">
            {showCoords ? "Hide" : "Show"}
          </button>
        </div>

        {showCoords && (
          <div className="mt-3 max-h-60 overflow-y-auto border border-gray-100 rounded-md bg-gray-50 p-3 text-xs text-gray-700 space-y-1">
            {polygonCoords.map(([lat, lng], index) => (
              <div key={index} className="flex items-center justify-between gap-2 group">
                <span>
                  {index + 1}: <span className="text-blue-700">{lng}</span>, <span className="text-blue-700">{lat}</span>
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

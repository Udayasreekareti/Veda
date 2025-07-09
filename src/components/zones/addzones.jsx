import React, { useEffect, useRef, useState } from 'react';
import { MapContainer, TileLayer, FeatureGroup, Polygon, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import 'leaflet-draw/dist/leaflet.draw.css';
import 'leaflet-draw';
import * as turf from '@turf/turf';

const DrawControl = ({ onCreate, drawnItemsRef, triggerDraw }) => {
  const map = useMap();

  useEffect(() => {
    const drawnItems = drawnItemsRef.current;
    if (!map || !drawnItems) return;

    map.addLayer(drawnItems);

    const drawControl = new L.Control.Draw({
      draw: false, // We will manually trigger polygon
      edit: { featureGroup: drawnItems, remove: true },
    });
    map.addControl(drawControl);

    map.on(L.Draw.Event.CREATED, (e) => {
      drawnItems.clearLayers();
      drawnItems.addLayer(e.layer);
      onCreate?.(e.layer);
    });

    return () => {
      map.removeControl(drawControl);
      map.removeLayer(drawnItems);
    };
  }, [map]);

  useEffect(() => {
    if (triggerDraw && map) {
      const drawPolygon = new L.Draw.Polygon(map, {
        shapeOptions: { color: '#0077ff' },
      });
      drawPolygon.enable();
    }
  }, [triggerDraw]);

  return null;
};

export default function ZoneFormWithMap() {
  const [formData, setFormData] = useState({
    ZONE_NAME: '',
    CITY: '',
    STATE: '',
    AREA: '',
    COORDINATES: [],
  });

  const [drawNow, setDrawNow] = useState(false);
  const mapRef = useRef();
  const drawnItemsRef = useRef(new L.FeatureGroup());

  const handleDrawClick = () => {
    setDrawNow(true);
    setTimeout(() => setDrawNow(false), 500); // reset draw trigger
  };

  const handleCreate = (layer) => {
    const latlngs = layer.getLatLngs()[0];
    const coordinates = latlngs.map(p => [p.lng, p.lat]);
    coordinates.push(coordinates[0]); // Close polygon
    const area = (turf.area(turf.polygon([coordinates])) / 1e6).toFixed(2);

    setFormData(prev => ({
      ...prev,
      AREA: area,
      COORDINATES: coordinates,
    }));

    mapRef.current?.fitBounds(layer.getBounds());
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const payload = {
      ZONE_NAME: formData.ZONE_NAME,
      CITY: formData.CITY,
      STATE: formData.STATE,
      AREA: formData.AREA,
      ZONE_TYPE: 'Polygon',
      GEOMETRY: {
        type: 'Polygon',
        coordinates: [formData.COORDINATES],
      },
    };

    console.log('Submitting payload:', payload);
    // TODO: replace with actual API call
  };

  const states = [
    'Telangana', 'Andhra Pradesh', 'Karnataka', 'Tamil Nadu', 'Maharashtra',
    'Uttar Pradesh', 'West Bengal', 'Bihar', 'Gujarat', 'Rajasthan',
  ];

  return (
    <div className="max-w-6xl mx-auto mt-10 p-6 bg-white rounded-xl shadow space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold text-gray-800">Create Zone</h2>
        <button
          onClick={handleDrawClick}
          className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
        >
          + Create Zone
        </button>
      </div>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-sm">
        <div>
          <label className="block text-gray-600 mb-1">Zone Name</label>
          <input
            type="text"
            name="ZONE_NAME"
            value={formData.ZONE_NAME}
            onChange={handleChange}
            required
            className="w-full border rounded px-3 py-2 bg-gray-50"
          />
        </div>
        <div>
          <label className="block text-gray-600 mb-1">City</label>
          <input
            type="text"
            name="CITY"
            value={formData.CITY}
            onChange={handleChange}
            required
            className="w-full border rounded px-3 py-2 bg-gray-50"
          />
        </div>
        <div>
          <label className="block text-gray-600 mb-1">State</label>
          <select
            name="STATE"
            value={formData.STATE}
            onChange={handleChange}
            className="w-full border rounded px-3 py-2 bg-gray-50"
            required
          >
            <option value="">Select State</option>
            {states.map((s, i) => (
              <option key={i} value={s}>{s}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-gray-600 mb-1">Area (sq. km)</label>
          <input
            type="text"
            name="AREA"
            value={formData.AREA}
            disabled
            className="w-full border rounded px-3 py-2 bg-gray-100"
          />
        </div>
        <div className="col-span-2 flex justify-end">
          <button
            type="submit"
            className="px-6 py-2 bg-green-600 text-white rounded hover:bg-green-700"
          >
            Save Zone
          </button>
        </div>
      </form>

      <div>
        <MapContainer
          center={[17.385, 78.4867]}
          zoom={12}
          style={{ height: '400px', width: '100%' }}
          whenCreated={(map) => (mapRef.current = map)}
        >
          <TileLayer
            attribution="&copy; OpenStreetMap contributors"
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <FeatureGroup ref={drawnItemsRef}>
            <DrawControl
              onCreate={handleCreate}
              drawnItemsRef={drawnItemsRef}
              triggerDraw={drawNow}
            />
          </FeatureGroup>
          {formData.COORDINATES.length > 2 && (
            <Polygon
              positions={formData.COORDINATES.map(([lng, lat]) => [lat, lng])}
              pathOptions={{ color: '#0077ff' }}
            />
          )}
        </MapContainer>
      </div>
    </div>
  );
}

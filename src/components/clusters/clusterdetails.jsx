
// export default function ClusterDetails(props) {
//     const { data } = props
//     return (
//         <div className="w-full overflow-hidden bg-white sm:rounded-lg">
//             <div className="mx-auto grid max-w-2xl grid-cols-1 grid-rows-1 items-start gap-x-8 gap-y-8 lg:mx-0 lg:max-w-none lg:grid-cols-1 pl-4 sm:pl-0 border border-gary-900/5 rounded">
//                 <div className="sm:mx-0 sm:rounded-lg sm:px-8 sm:pb-14 lg:col-span-2 lg:row-span-2 lg:row-end-2 py-5 pr-5">
//                     <div className="flex flex-col sm:flex-row justify-between">
//                         <div className="sm:w-[80%]">
//                             <h2 className="text-xl font-semibold leading-6 text-gray-900 pb-6">Basic Details</h2>
//                             <dl className="grid grid-cols-1 gap-x-4 gap-y-4 sm:grid-cols-2">
//                                 <div className="sm:col-span-1">
//                                     <dt className="text-sm font-bold text-gray-500">Name</dt>
//                                     <dd className="mt-1 text-sm text-gray-900">{data?.CLUSTER_NAME || "Not Available"}</dd>
//                                 </div>
//                                 <div className="sm:col-span-1">
//                                     <dt className="text-sm font-bold text-gray-500">Area</dt>
//                                     <dd className="mt-1 text-sm text-gray-900">{data?.AREA || "Not Available"}</dd>
//                                 </div>
//                                 <div className="sm:col-span-1">
//                                     <dt className="text-sm font-bold text-gray-500">City</dt>
//                                     <dd className="mt-1 text-sm text-gray-900">{data?.CITY}</dd>
//                                 </div>
//                                 <div className="sm:col-span-1">
//                                     <dt className="text-sm font-bold text-gray-500">State</dt>
//                                     <dd className="mt-1 text-sm text-gray-900">{data?.STATE}</dd>
//                                 </div>
//                             </dl>
//                         </div>
//                     </div>
//                 </div>
//             </div>
//         </div>
//     )
// }
// !-----------------------------------------------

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

export default function ClusterDetails({ data, partitions = [], clusters = [] }) {
  const [showCoords, setShowCoords] = useState(false);

  const isPartition = !!data?.PARTITION_NAME;
  const polygonCoords = data?.GEOMETRY?.coordinates?.[0]?.map(([lng, lat]) => [lat, lng]) || [];

  const parentCluster = isPartition
    ? clusters.find((c) => c._id === data.FROM_CLUSTER)
    : null;

  const relatedPartitions = !isPartition
    ? partitions.filter((p) => p.FROM_CLUSTER === data._id)
    : [];

  return (
    <div className="bg-white w-full rounded-xl p-6 space-y-6 border border-gray-200 shadow">
      {/* Info Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="col-span-2 space-y-4 text-sm">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {isPartition ? (
              <>
                <Detail label="Partition Name" value={data.PARTITION_NAME} />
                <Detail label="Parent Cluster" value={parentCluster?.CLUSTER_NAME || "N/A"} />
              </>
            ) : (
              <Detail label="Cluster Name" value={data.CLUSTER_NAME} />
            )}
            <Detail label="City" value={data.CITY} />
            <Detail label="State" value={data.STATE} />
            <Detail label="Area" value={`${data.AREA} km²`} />
          </div>
        </div>

        {/* Map Section */}
        <div className="rounded-md overflow-hidden border border-gray-300 shadow-sm">
          <MapContainer
            style={{ height: "250px", width: "100%" }}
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
              pathOptions={{ color: isPartition ? "#10B981" : "#1D4ED8", weight: 2 }}
            />
            <FitPolygon coordinates={polygonCoords} />
          </MapContainer>
        </div>
      </div>

      {/* Coordinates Toggle */}
      <div className="border-t pt-4">
        <div
          className="flex items-center justify-between cursor-pointer"
          onClick={() => setShowCoords(!showCoords)}
        >
          <p className="text-gray-700 font-semibold">Coordinates ({polygonCoords.length})</p>
          <button className="text-sm text-blue-600 hover:underline">
            {showCoords ? "Hide" : "Show"}
          </button>
        </div>

        {showCoords && (
          <div className="mt-3 max-h-60 overflow-y-auto border rounded-md bg-gray-50 p-3 text-xs text-gray-700 space-y-1">
            {polygonCoords.map(([lat, lng], index) => (
              <div key={index}>
                {index + 1}: <span className="text-blue-700">{lng}</span>,{" "}
                <span className="text-blue-700">{lat}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Partition List */}
      {!isPartition && (
        <div className="mt-6">
          <h3 className="font-semibold text-gray-800 mb-2">Partitions in this Cluster:</h3>
          {relatedPartitions.length === 0 ? (
            <p className="text-sm italic text-gray-500">No partitions available.</p>
          ) : (
            <ul className="text-sm text-gray-700 list-disc pl-5 space-y-1">
              {relatedPartitions.map((p, idx) => (
                <li key={p._id}>
                  {p.PARTITION_NAME} ({p.CITY}, {p.STATE}) — {p.AREA} km²
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}

const Detail = ({ label, value }) => (
  <div>
    <p className="text-gray-500">{label}</p>
    <p className="font-medium text-gray-900">{value}</p>
  </div>
);

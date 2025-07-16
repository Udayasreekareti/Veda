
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

export default function ClusterDetails({ data }) {
  const [showCoords, setShowCoords] = useState(false);

  const polygonCoords = data?.GEOMETRY?.coordinates?.[0]?.map(([lng, lat]) => [lat, lng]) || [];

  const statusMap = {
    1: "Inactive",
    2: "Active",
    3: "Deleted",
  };

  return (
    <div className="bg-white w-full rounded-xl p-4 space-y-6 relative border border-gray-200">
      <div className="flex flex-col lg:flex-row justify-between gap-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-sm w-[70%]">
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
            <p className="text-gray-500">Cluster Type</p>
            <p className="font-medium text-gray-900">{data.CLUSTER_TYPE || data.data_TYPE}</p>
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

        <div className="w-[25%] border-l pl-5 border-gray-100">
          <p className="text-gray-700 font-semibold mb-2">Cluster Preview Map:</p>
          <div className="h-64 w-[100%] rounded-lg overflow-hidden border border-gray-200">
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

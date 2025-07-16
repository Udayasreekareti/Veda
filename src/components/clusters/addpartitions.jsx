// import React, { useCallback, useContext, useEffect, useRef, useState } from 'react';
// import { MapContainer, TileLayer, FeatureGroup, Polygon, useMap, } from 'react-leaflet';
// import L from 'leaflet';
// import 'leaflet/dist/leaflet.css';
// import 'leaflet-draw/dist/leaflet.draw.css';
// import 'leaflet-draw';
// import * as turf from '@turf/turf';
// import Button from '../common/button';
// import Input from '../common/input';
// import ComboBox from '../common/combobox';
// import RootContext from '../config/rootcontext';


// const DrawControl = ({ onDrawStart, onCreate, onDelete, drawnItemsRef, onEdit }) => {
//     const map = useMap();

//     useEffect(() => {
//         const drawnItems = drawnItemsRef.current;
//         if (!map || !drawnItems) return;

//         map.addLayer(drawnItems);

//         const drawControl = new L.Control.Draw({
//             draw: false,
//             edit: {
//                 featureGroup: drawnItems,
//                 remove: false,
//             },
//         });

//         map.addControl(drawControl);

//         const handleCreated = (e) => {
//             const layer = e.layer;
//             drawnItems.addLayer(layer);
//             onCreate?.(layer);
//         };

//         const handleDeleted = (e) => {
//             e.layers.eachLayer(layer => {
//                 const partitionId = layer.options?.partitionId;
//                 const clusterId = layer.options?.clusterId;

//                 if (partitionId) {
//                     onDelete?.(partitionId);
//                 } else if (clusterId) {
//                     onDelete?.(clusterId);
//                 }
//             });
//         };


//         const handleEdited = (e) => {
//             e.layers.eachLayer((layer) => {
//                 try {
//                     const latlngs = layer.getLatLngs();
//                     if (!latlngs?.length) return;

//                     const ring = Array.isArray(latlngs[0]) ? latlngs[0] : latlngs;
//                     const coords = ring.map(p => [p.lng, p.lat]);
//                     coords.push(coords[0]); // Close polygon

//                     const polygon = turf.polygon([coords]);
//                     const updatedArea = turf.area(polygon) / 1e6;

//                     // Check if it's a cluster or partition
//                     if (layer.options?.partitionId) {
//                         setNewPartitionData(prev => ({
//                             ...prev,
//                             layer,
//                             latlngs: ring.map(p => ({ lat: p.lat, lng: p.lng })),
//                             area: updatedArea.toFixed(2),
//                         }));
//                     } else {
//                         setNewPartitionData(prev => ({
//                             ...prev,
//                             layer,
//                             rawLatLngs: ring,
//                             area: updatedArea.toFixed(2),
//                         }));
//                     }

//                     console.log("Edited polygon area updated:", updatedArea.toFixed(2), "km²");
//                 } catch (err) {
//                     console.error("Error calculating area on edit:", err);
//                 }
//             });
//         };




//         map.on(L.Draw.Event.CREATED, handleCreated);
//         map.on(L.Draw.Event.EDITED, handleEdited);
//         map.on(L.Draw.Event.DELETED, handleDeleted);

//         onDrawStart((options = {}, partitionIndex = null) => {
//             const drawPolygon = new L.Draw.Polygon(map, {
//                 shapeOptions: {
//                     color: partitionIndex !== null ? 'green' : '#3388ff',
//                     weight: 2,
//                     ...options,
//                 },
//             });
//             drawPolygon.enable();
//         });

//         return () => {
//             map.off(L.Draw.Event.CREATED, handleCreated);
//             map.off(L.Draw.Event.EDITED, handleEdited);
//             map.off(L.Draw.Event.DELETED, handleDeleted);
//             map.removeControl(drawControl);
//             map.removeLayer(drawnItems);
//         };
//     }, [map, onDrawStart, onCreate, onDelete, drawnItemsRef, onEdit]);

//     return null;
// };

// const states = [
//     "Andhra Pradesh",
//     "Arunachal Pradesh",
//     "Assam",
//     "Bihar",
//     "Chhattisgarh",
//     "Goa",
//     "Gujarat",
//     "Haryana",
//     "Himachal Pradesh",
//     "Jharkhand",
//     "Karnataka",
//     "Kerala",
//     "Madhya Pradesh",
//     "Maharashtra",
//     "Manipur",
//     "Meghalaya",
//     "Mizoram",
//     "Nagaland",
//     "Odisha",
//     "Punjab",
//     "Rajasthan",
//     "Sikkim",
//     "Tamil Nadu",
//     "Telangana",
//     "Tripura",
//     "Uttar Pradesh",
//     "Uttarakhand",
//     "West Bengal"
// ];


// const token = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJlbXBsb3llZUlkIjoiNjc3Y2JlZWQ5MWEwMGU2ZGI0Y2NjZGE0IiwiaWF0IjoxNzQ5NzIwMzU3fQ.2q5_QyanDTK6blnTInlaYswDenMGWwbAP-Fqg47Aq4E"
// const AddPartitions = (props) => {
//     const { clusters, partitions, onGetAllPartitions, cancel, changeMode, drawStartRef, drawnItemsRef, setNewPartitionData, newPartitionData, editData } = props;
//     const [drawingForPartitionIndex, setDrawingForPartitionIndex] = useState(null);
//     const [editingPartitionIndex, setEditingPartitionIndex] = useState(null);
//     const [alert, setAlert] = useState({ show: false, type: '', message: '' });
//     const { rootContext, setRootContext } = useContext(RootContext);

//     const partitionSubmitRef = useRef(false);

//     const nameInputRef = useRef(null);
//     const mapRef = useRef();

//     const handleCreate = (layer) => {
//         const rawLatLngs = layer.getLatLngs()[0]; // [LatLng]

//         // Convert to [lng, lat] and close the ring
//         const latlngs = rawLatLngs.map(p => [p.lng, p.lat]);
//         const closedLatLngs = [...latlngs, latlngs[0]];

//         // ✅ Ensure at least 4 coordinates (closed ring)
//         if (closedLatLngs.length < 4) {           
//             setRootContext((prevContext) => ({
//                 ...prevContext,
//                 toast: {
//                     show: true,
//                     dismiss: true,
//                     type: "warning",
//                     title: "Warning",
//                     message: "Polygon must have at least 4 coordinates (first and last must be the same).",
//                 },
//             }));
//             drawnItemsRef.current.removeLayer(layer);
//             return;
//         }

//         let newPolygon;
//         try {
//             newPolygon = turf.polygon([closedLatLngs]);
//         } catch (err) {
//             setAlert({
//                 show: true,
//                 type: 'error',
//                 message: "Invalid polygon: " + err.message,
//             });
//             drawnItemsRef.current.removeLayer(layer);
//             return;
//         }

//         const area = turf.area(newPolygon) / 1e6; // in sq km

//         // ✅ CASE 1: Creating a Partition inside a Cluster
//         if (drawingForPartitionIndex !== null) {
//             const targetCluster = clusters[drawingForPartitionIndex];
//             const targetLatlngs = targetCluster.GEOMETRY.coordinates[0]; // [ [lng, lat], ... ]
//             const closedTarget = [...targetLatlngs, targetLatlngs[0]];
//             const targetPolygon = turf.polygon([closedTarget]);

//             // ✅ Check if partition is fully inside the cluster
//             if (!turf.booleanWithin(newPolygon, targetPolygon)) {
//                 setAlert({
//                     show: true,
//                     type: 'warning',
//                     message: "Partition must be completely inside the selected cluster.",
//                 });
//                 drawnItemsRef.current.removeLayer(layer);
//                 return;
//             }

//             // ✅ Check for intersection with other clusters (optional)
//             for (let i = 0; i < clusters.length; i++) {
//                 if (i === drawingForPartitionIndex) continue;

//                 const other = clusters[i];
//                 const otherLatlngs = other.GEOMETRY.coordinates[0];
//                 const closedOther = [...otherLatlngs, otherLatlngs[0]];
//                 const otherPolygon = turf.polygon([closedOther]);

//                 if (turf.booleanIntersects(newPolygon, otherPolygon)) {
//                     setAlert({
//                         show: true,
//                         type: 'warning',
//                         message: "Partition intersects another cluster.",
//                     });
//                     drawnItemsRef.current.removeLayer(layer);
//                     return;
//                 }
//             }

//             // ✅ Check overlap with other partitions in same cluster
//             const existingPartitions = partitions?.filter(
//                 part => part.FROM_CLUSTER === targetCluster._id
//             ) || [];

//             for (const part of existingPartitions) {
//                 const coords = part.GEOMETRY?.coordinates?.[0];
//                 if (!coords || coords.length < 3) continue;

//                 const partPolygon = turf.polygon([
//                     coords.map(([lat, lng]) => [lng, lat])
//                 ]);

//                 if (
//                     turf.booleanIntersects(newPolygon, partPolygon) ||
//                     turf.booleanContains(newPolygon, partPolygon) ||
//                     turf.booleanContains(partPolygon, newPolygon)
//                 ) {
//                     setAlert({
//                         show: true,
//                         type: 'warning',
//                         message: "This partition overlaps with another partition in the same cluster.",
//                     });
//                     drawnItemsRef.current.removeLayer(layer);
//                     return;
//                 }
//             }

//             // ✅ Valid partition
//             const formattedLatlngs = rawLatLngs.map(p => [p.lat, p.lng]);
//             setNewPartitionData({
//                 name: '',
//                 city: '',
//                 area: area.toFixed(2),
//                 layer,
//                 latlngs: formattedLatlngs,
//             });

//             setTimeout(() => {
//                 const input = document.querySelector("#partitionNameInput");
//                 if (input) input.focus();
//             }, 0);

//             return;
//         }

//         // ✅ CASE 2: Creating a Main Cluster
//         for (const existing of clusters) {
//             const existingLatlngs = existing.GEOMETRY?.coordinates?.[0];
//             if (!existingLatlngs) continue;

//             const closedExisting = [...existingLatlngs, existingLatlngs[0]];
//             const existingPolygon = turf.polygon([closedExisting]);

//             if (
//                 turf.booleanIntersects(newPolygon, existingPolygon) ||
//                 turf.booleanContains(newPolygon, existingPolygon) ||
//                 turf.booleanContains(existingPolygon, newPolygon)
//             ) {
//                 setAlert({
//                     show: true,
//                     type: 'warning',
//                     message: 'This cluster overlaps with an existing cluster.',
//                 });
//                 drawnItemsRef.current.removeLayer(layer);
//                 return;
//             }
//         }

//         // ✅ Valid cluster creation
//         const formattedLatlngs = rawLatLngs.map(p => [p.lat, p.lng]);
//         setNewPartitionData({
//             layer,
//             rawLatLngs,
//             area: area.toFixed(2),
//             latlngs: formattedLatlngs,
//         });

//         setTimeout(() => {
//             if (nameInputRef.current) nameInputRef.current.focus();
//             const input = document.querySelector("#partitionNameInput");
//             if (input) input.focus();
//         }, 0);
//     };

//     const latlngs = newPartitionData.rawLatLngs?.map(p => [+p.lng, +p.lat]) || [];

//     if (latlngs.length > 0) {
//         const first = latlngs[0];
//         const last = latlngs[latlngs.length - 1];

//         // Check if first and last are different, then close the polygon
//         if (first[0] !== last[0] || first[1] !== last[1]) {
//             latlngs.push(first);
//         }
//     }

//     const partlatlngs = Array.isArray(newPartitionData?.latlngs)
//         ? newPartitionData.latlngs.every(item => typeof item === 'object' && 'lat' in item && 'lng' in item)
//             ? newPartitionData.latlngs.map(item => [+item.lat, +item.lng])
//             : newPartitionData.latlngs
//         : [];

//     if (partlatlngs.length > 0) {
//         const first = partlatlngs[0];
//         const last = partlatlngs[partlatlngs.length - 1];

//         // Check if first and last are different, then close the polygon
//         if (first[0] !== last[0] || first[1] !== last[1]) {
//             partlatlngs.push(first);
//         }
//     }


//     const part_payload = {
//         "TYPE": editingPartitionIndex ? "u" : "i",
//         "PARTITION_NAME": newPartitionData.name,
//         "STATE": newPartitionData?.state?.name,
//         "CITY": newPartitionData.city,
//         "PARTITION_TYPE": "Polygon",
//         "AREA": newPartitionData.area,
//         "GEOMETRY": {
//             "coordinates": [partlatlngs],
//             "type": "Polygon"
//         },
//         "CLUSTER_ID": editData?._id || "682441ba79c844f900189c83"
//     }
//     if (editingPartitionIndex) {
//         part_payload.ID = editingPartitionIndex
//     }

//     const onPartSave = async (id) => {
//         try {
//             fetch(`https://dev.balert.in/api/adminUser/partition`, {
//                 method: "POST",
//                 headers: {
//                     Accept: "application/json",
//                     "Content-Type": "application/json",
//                     Authorization: `${token}`,
//                 },
//                 body: JSON.stringify(id ? { "TYPE": "d", "ID": id } : part_payload)
//             })
//                 .then((res) => {
//                     if (res.ok) {
//                         onGetAllPartitions()
//                         setAlert({ show: true, type: 'success', message: id ? "Partitions Deleted Successfully" : "Partitions Created Successfully" });
//                     } else {
//                         setAlert({ show: true, type: 'error', message: "Something Went Wrong" });
//                     }

//                 })
//                 .catch((err) => {
//                     console.log(err);
//                 });
//         } catch (err) {
//             console.log(err);
//         }
//     };


//     const handlePartitionSubmit = (e) => {
//         e.preventDefault();
//         partitionSubmitRef.current = false;

//         if (!newPartitionData || !newPartitionData.layer) return;

//         const { name, city, layer } = newPartitionData;
//         if (!name || !city || !layer) return;

//         const id = Date.now();
//         layer.options.partitionId = id;

//         // ✅ Add updated layer to drawnItemsRef (if not already)
//         if (!drawnItemsRef.current.hasLayer(layer)) {
//             drawnItemsRef.current.addLayer(layer);
//         }

//         // ✅ Disable editing
//         layer.editing?.disable?.(); // If using Leaflet.Editable
//         layer.dragging?.disable?.(); // Just in case it's draggable
//         layer.off(); // Optional: Remove any attached events
//         layer.setStyle({ color: '#3388ff' }); // Optional: visually indicate disabled

//         // ✅ Remove from editable feature group (optional but stronger)
//         drawnItemsRef.current.removeLayer(layer);

//         // ✅ Add back as a plain layer (non-editable)
//         drawnItemsRef.current.addLayer(layer);

//         // ✅ Reset state
//         setNewPartitionData({ name: '', city: '', area: '', layer: null, latlngs: [] });
//         setDrawingForPartitionIndex(null);
//         setEditingPartitionIndex(null);

//         // ✅ Callback
//         onPartSave();
//     };

//     const handleDrawClick = () => {
//         if (drawStartRef.current) drawStartRef.current();
//     };

//     const updateClusterDataFromLayer = useCallback((type, layer) => {
//         const rawLatLngs = layer.getLatLngs()[0];
//         const latlngs = rawLatLngs.map(p => [p.lng, p.lat]);
//         const closedLatLngs = [...latlngs, latlngs[0]];
//         const polygon = turf.polygon([closedLatLngs]);
//         const area = turf.area(polygon) / 1e6;
//         setNewPartitionData({
//             area: area.toFixed(2),
//             latlngs: rawLatLngs.map(p => ({ lat: p.lat, lng: p.lng })),
//             layer,
//         });
//     }, []);

//     return (
//         <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 px-4 sm:px-8 lg:px-16 py-10 mt-20">
//             {/* Partition Form */}
//             <div className="space-y-8">
//                 <div className="bg-white p-8 rounded-2xl shadow-xl">
//                     <div className="flex items-center justify-between border-b pb-4 mb-6">
//                         <h2 className="text-2xl font-semibold text-gray-800">
//                             {changeMode === "update" ? "Edit Partition" : "Add Partition"}
//                         </h2>
//                         {changeMode !== "update" && (
//                             <button
//                                 className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition text-sm font-medium"
//                                 onClick={handleDrawClick}
//                             >
//                                 + Create Partition
//                             </button>
//                         )}
//                     </div>

//                     <div className="bg-white p-8 space-y-6">
//                         <h3 className="text-xl font-semibold text-blue-600">
//                             Add Partition to: {clusters[drawingForPartitionIndex]?.name}
//                         </h3>
//                         <form onSubmit={handlePartitionSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-6">
//                             <Input
//                                 title="Partition Name"
//                                 type="text"
//                                 placeholder="Enter Partition Name"
//                                 value={newPartitionData.name}
//                                 onChange={(e) => setNewPartitionData(prev => ({ ...prev, name: e.target.value }))}
//                                 required
//                             />
//                             <Input
//                                 title="City"
//                                 type="text"
//                                 placeholder="Enter City"
//                                 value={newPartitionData.city}
//                                 onChange={(e) => setNewPartitionData(prev => ({ ...prev, city: e.target.value }))}
//                                 required
//                             />
//                             <ComboBox
//                                 title="State"
//                                 placeholder="Select State"
//                                 data={states || []}
//                                 value={newPartitionData.state}
//                                 onChange={(e) => setNewPartitionData(prev => ({ ...prev, state: e }))}
//                             />
//                             <Input
//                                 title="Area (sq. km)"
//                                 type="text"
//                                 value={newPartitionData.area}
//                                 disabled
//                                 required
//                             />
//                         </form>
//                     </div>
//                 </div>



//                 {/* Footer Buttons */}
//                 <div className="flex justify-end gap-4 mt-4">
//                     <Button
//                         type="button"
//                         onClick={() => {
//                             if (newPartitionData.layer && drawnItemsRef.current) {
//                                 drawnItemsRef.current.removeLayer(newPartitionData.layer);
//                             }
//                             setNewPartitionData({ name: "", city: "", area: "", state: "", layer: null });
//                             cancel();
//                         }}
//                         title="Cancel"
//                         btnType="cancel"
//                     />
//                     <Button type="submit" btnType="save" title="Save" />
//                 </div>
//             </div>

//             {/* Map Section */}
//             <div className="w-full h-[700px]">
//                 <div className="bg-white rounded-2xl shadow-xl p-4 h-full flex flex-col">
//                     <h2 className="text-lg font-semibold text-gray-800 mb-4">Cluster Map View</h2>
//                     <div className="flex-1 rounded overflow-hidden border border-gray-300">
//                         <MapContainer
//                             center={[17.3871, 78.49167]}
//                             zoom={9}
//                             style={{ height: '100%', width: '100%' }}
//                             whenCreated={(mapInstance) => { mapRef.current = mapInstance; }}
//                             className="rounded"
//                         >
//                             <TileLayer
//                                 attribution='© OpenStreetMap contributors'
//                                 url='https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png'
//                             />
//                             <FeatureGroup>
//                                 <DrawControl
//                                     onDrawStart={(fn) => (drawStartRef.current = fn)}
//                                     onCreate={handleCreate}
//                                     onDelete={() => { }}
//                                     drawnItemsRef={drawnItemsRef}
//                                     onEdit={updateClusterDataFromLayer}
//                                 />
//                             </FeatureGroup>

//                             {clusters?.map((cluster, index) => {
//                                 const clusterPartitions = partitions?.filter(partition => partition.FROM_CLUSTER === cluster._id);
//                                 return (
//                                     <React.Fragment key={index}>
//                                         {cluster?.GEOMETRY?.coordinates?.[0] && (
//                                             <Polygon
//                                                 positions={cluster.GEOMETRY.coordinates[0].map(([lng, lat]) => [lat, lng])}
//                                                 pathOptions={{
//                                                     color: drawingForPartitionIndex === index ? '#3B82F6' : '#EF4444',
//                                                     fillOpacity: drawingForPartitionIndex === index ? 0.3 : 0.1,
//                                                     weight: drawingForPartitionIndex === index ? 2.5 : 1,
//                                                 }}
//                                             />
//                                         )}
//                                         {clusterPartitions?.map((partition) => (
//                                             <Polygon
//                                                 key={`${cluster._id}-${partition._id}`}
//                                                 positions={partition.GEOMETRY.coordinates[0].map(([lng, lat]) => [lat, lng])}
//                                                 pathOptions={{ color: '#10B981', fillOpacity: 0.2, weight: 1 }}
//                                             />
//                                         ))}
//                                     </React.Fragment>
//                                 );
//                             })}
//                         </MapContainer>
//                     </div>
//                 </div>
//             </div>
//         </div>
//     );
// };

// export default AddPartitions;
// !---------------------------------------------------------------

import React, { useEffect, useRef } from "react";
import {
  MapContainer,
  TileLayer,
  FeatureGroup,
  useMap,
  Polygon,
} from "react-leaflet";
import L from "leaflet";
import * as turf from "@turf/turf";
import "leaflet/dist/leaflet.css";
import "leaflet-draw/dist/leaflet.draw.css";
import "leaflet-draw";
import Button from "../common/button";
import Input from "../common/input";
import ComboBox from "../common/combobox";
import { ArrowLeftIcon } from "@heroicons/react/24/solid";

const states = [
  "Telangana", "Andhra Pradesh", "Karnataka",
  "Tamil Nadu", "Maharashtra", "Uttar Pradesh"
];

const DrawControl = ({ onDrawStart, onCreate, onEdit, drawnItemsRef }) => {
  const map = useMap();

  useEffect(() => {
    const drawnItems = drawnItemsRef.current;
    if (!map || !drawnItems) return;

    map.addLayer(drawnItems);

    const drawControl = new L.Control.Draw({
      draw: false,
      edit: { featureGroup: drawnItems, remove: false },
    });

    map.addControl(drawControl);

    const handleCreated = (e) => {
      const layer = e.layer;
      drawnItems.addLayer(layer);
      onCreate?.(layer);
    };

    const handleEdited = (e) => {
      e.layers.eachLayer((layer) => {
        onEdit?.(layer);
      });
    };

    map.on(L.Draw.Event.CREATED, handleCreated);
    map.on(L.Draw.Event.EDITED, handleEdited);

    onDrawStart?.((options = {}) => {
      const drawPolygon = new L.Draw.Polygon(map, {
        shapeOptions: { color: "#10B981", weight: 2, ...options },
      });
      drawPolygon.enable();
    });

    return () => {
      map.off(L.Draw.Event.CREATED, handleCreated);
      map.off(L.Draw.Event.EDITED, handleEdited);
      map.removeControl(drawControl);
      map.removeLayer(drawnItems);
    };
  }, [map, onDrawStart, onCreate, onEdit, drawnItemsRef]);

  return null;
};

const AddPartitions = ({
  clusters,
  partitions,
  cancel,
  changeMode,
  drawStartRef,
  drawnItemsRef,
  editData,
  newPartitionData,
  setNewPartitionData,
  onSave,
}) => {
  const mapRef = useRef();
  const isPreview = changeMode === "preview";

  useEffect(() => {
    if (changeMode === "update" && editData?.GEOMETRY) {
      const coords = editData.GEOMETRY.coordinates?.[0] || [];
      const latlngs = coords.map(([lng, lat]) => ({ lat, lng }));

      const polygon = L.polygon(latlngs, { color: "#F59E0B", weight: 3 });
      polygon.options.partitionId = editData._id;

      setTimeout(() => {
        if (drawnItemsRef.current) {
          drawnItemsRef.current.clearLayers();
          drawnItemsRef.current.addLayer(polygon);
          if (polygon.editing?.enable) {
            polygon.editing.enable();
          }
        }
      }, 300);

      setNewPartitionData({
        _id: editData._id,
        name: editData.PARTITION_NAME,
        city: editData.CITY,
        state: editData.STATE,
        area: editData.AREA,
        layer: polygon,
        latlngs,
        fromCluster: editData.FROM_CLUSTER,
      });
    }
  }, [changeMode, editData, setNewPartitionData]);

  const handleCreate = (layer) => {
    const latlngs = layer.getLatLngs()[0];
    const coords = latlngs.map((p) => [p.lng, p.lat]);
    coords.push(coords[0]);

    const polygon = turf.polygon([coords]);
    const area = (turf.area(polygon) / 1e6).toFixed(2);

    const formattedLatlngs = latlngs.map((p) => ({ lat: p.lat, lng: p.lng }));

    setNewPartitionData((prev) => ({
      ...prev,
      area,
      layer,
      latlngs: formattedLatlngs,
      // fromCluster: editData?._id,
      fromCluster: editData?.FROM_CLUSTER || editData?._id,
    }));
  };

  const handleEdit = (layer) => {
    const latlngs = layer.getLatLngs()[0];
    const coords = latlngs.map((p) => [p.lng, p.lat]);
    coords.push(coords[0]);

    const polygon = turf.polygon([coords]);
    const area = (turf.area(polygon) / 1e6).toFixed(2);
    const formattedLatlngs = latlngs.map((p) => ({ lat: p.lat, lng: p.lng }));

    // Overlap check
    const siblingPartitions = partitions.filter(
      (p) => p.FROM_CLUSTER === editData?.FROM_CLUSTER && p._id !== editData?._id
    );

    const overlaps = siblingPartitions.some((sibling) => {
      const siblingCoords = sibling.GEOMETRY?.coordinates?.[0];
      if (!siblingCoords) return false;
      const siblingPoly = turf.polygon([siblingCoords]);
      return (
        turf.booleanOverlap(polygon, siblingPoly) ||
        turf.booleanContains(siblingPoly, polygon) ||
        turf.booleanContains(polygon, siblingPoly)
      );
    });

    if (overlaps) {
      alert("Edited partition overlaps with a sibling. Please adjust the shape.");
      return;
    }

    setNewPartitionData((prev) => ({
      ...prev,
      area,
      latlngs: formattedLatlngs,
      layer,
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (drawnItemsRef.current && drawnItemsRef.current.getLayers().length > 0) {
      const editedLayer = drawnItemsRef.current.getLayers()[0];
      const latlngs = editedLayer.getLatLngs()[0];
      const finalLatlngs = latlngs.map((p) => ({ lat: p.lat, lng: p.lng }));
      const coords = finalLatlngs.map((p) => [p.lng, p.lat]);
      coords.push(coords[0]);

      const newPoly = turf.polygon([coords]);

      const siblingPartitions = partitions.filter(
        (p) => p.FROM_CLUSTER === editData?._id && p._id !== newPartitionData._id
      );

      const overlaps = siblingPartitions.some((sibling) => {
        const siblingCoords = sibling.GEOMETRY?.coordinates?.[0];
        if (!siblingCoords) return false;
        const siblingPoly = turf.polygon([siblingCoords]);
        return (
          turf.booleanOverlap(newPoly, siblingPoly) ||
          turf.booleanContains(siblingPoly, newPoly) ||
          turf.booleanContains(newPoly, siblingPoly)
        );
      });

      if (overlaps) {
        alert("The new partition overlaps with an existing partition in the same cluster.");
        return;
      }

      const area = (turf.area(newPoly) / 1e6).toFixed(2);
      const id = newPartitionData._id || Date.now().toString();

      const newPartition = {
        _id: id,
        PARTITION_NAME: newPartitionData.name,
        CITY: newPartitionData.city,
        STATE: newPartitionData.state,
        AREA: area,
        // FROM_CLUSTER: editData?._id,
        FROM_CLUSTER: newPartitionData.fromCluster || editData?.FROM_CLUSTER,

        GEOMETRY: {
          type: "Polygon",
          coordinates: [coords],
        },
      };

      onSave(newPartition);
      setNewPartitionData({});
      cancel();
    } else {
      alert("Please draw or edit a polygon before saving.");
    }
  };
useEffect(() => {
  if (isPreview && drawnItemsRef.current) {
    drawnItemsRef.current.clearLayers(); // 🧹 Remove old leftover drawn layers
  }
}, [isPreview]);

  return (
    // <div className="w-full h-screen flex flex-col bg-gray-50">
    <div className="w-full h-screen relative bg-gray-50">
      {/* <div className="bg-white px-6 py-4 shadow z-10"> */}
      <div className="absolute top-0 left-0 right-0 z-[999] bg-white px-6 py-4 shadow">
        <div className="flex gap-5 items-center mb-3 font-semibold">
          <ArrowLeftIcon className="h-8 text-red-600 cursor-pointer" onClick={cancel} />
          <h2 className="text-xl">
            {changeMode === "update"
              ? "Edit Partition"
              : isPreview
              ? "Preview All Polygons"
              : `Add Partition to: ${editData?.CLUSTER_NAME || ""}`}
          </h2>
        </div>

        {!isPreview && (
          <form onSubmit={handleSubmit} className="flex flex-wrap gap-4 items-end">
            <Input
              title="Partition Name"
              value={newPartitionData.name || ""}
              onChange={(e) => setNewPartitionData({ ...newPartitionData, name: e.target.value })}
            />
            <Input
              title="City"
              value={newPartitionData.city || ""}
              onChange={(e) => setNewPartitionData({ ...newPartitionData, city: e.target.value })}
            />
            <ComboBox
              title="State"
              data={states}
              value={newPartitionData.state || ""}
              onChange={(val) => setNewPartitionData({ ...newPartitionData, state: val })}
            />
            <Input title="Area (sq. km)" value={newPartitionData.area || ""} disabled />
            <Button title="Draw" type="button" btnType="secondary" onClick={() => drawStartRef.current?.()} />
            <Button title="Save" type="submit" btnType="save" />
            <Button title="Cancel" type="button" btnType="cancel" onClick={cancel} />
          </form>
        )}
      </div>

      <div className="absolute top-0 left-0 right-0 bottom-0 z-0">
        <MapContainer
            key={isPreview ? "preview" : "edit"} 
            center={[17.3871, 78.49167]}
            zoom={9}
            style={{ height: "100%", width: "100%" }}
            whenCreated={(map) => {
              mapRef.current = map;
              setTimeout(() => map.invalidateSize(), 200);
            }}
          >
          <TileLayer
            attribution="© OpenStreetMap contributors"
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          <FeatureGroup
            ref={(ref) => {
              drawnItemsRef.current = ref?.leafletElement || ref;
            }}
          >
            {!isPreview && (
              <DrawControl
                onDrawStart={(fn) => (drawStartRef.current = fn)}
                onCreate={handleCreate}
                onEdit={handleEdit}
                drawnItemsRef={drawnItemsRef}
              />
            )}
          </FeatureGroup>

          {isPreview ? (
  <>
    {clusters.map((cluster) => {
      const coords = cluster?.GEOMETRY?.coordinates?.[0];
      if (!coords) return null;
      const latlngs = coords.map(([lng, lat]) => [lat, lng]);
      return (
        <Polygon
          key={cluster._id}
          positions={latlngs}
          pathOptions={{ color: "#EF4444", fillOpacity: 0.2 }}
        />
      );
    })}
    {partitions.map((part) => {
      const coords = part?.GEOMETRY?.coordinates?.[0];
      if (!coords) return null;
      const latlngs = coords.map(([lng, lat]) => [lat, lng]);
      return (
        <Polygon
          key={part._id}
          positions={latlngs}
          pathOptions={{ color: "#10B981", fillOpacity: 0.2 }}
        />
      );
    })}
  </>
) : editData?._id ? (
  <>
    {clusters
      .filter((c) => c._id === (editData.FROM_CLUSTER || editData._id))
      .map((cluster) => {
        const coords = cluster?.GEOMETRY?.coordinates?.[0];
        if (!coords) return null;
        const latlngs = coords.map(([lng, lat]) => [lat, lng]);
        return (
          <Polygon
            key={cluster._id}
            positions={latlngs}
            pathOptions={{ color: "#EF4444", fillOpacity: 0.2 }}
          />
        );
      })}

    {partitions
      .filter((p) => p.FROM_CLUSTER === (editData.FROM_CLUSTER || editData._id))
      .map((part) => {
        const coords = part?.GEOMETRY?.coordinates?.[0];
        if (!coords) return null;
        const latlngs = coords.map(([lng, lat]) => [lat, lng]);
        const isEditing = part._id === editData._id;
        return (
          <Polygon
            key={part._id}
            positions={latlngs}
            pathOptions={{
              color: isEditing ? "#F59E0B" : "#10B981",
              fillOpacity: 0.2,
              weight: isEditing ? 3 : 1,
            }}
          />
        );
      })}
  </>
) : null}

        </MapContainer>
      </div>
    </div>
  );
};

export default AddPartitions;

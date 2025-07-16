// import React, { useCallback, useEffect, useRef, useState } from 'react';
// import { MapContainer, TileLayer, FeatureGroup, Polygon, useMap, } from 'react-leaflet';
// import L from 'leaflet';
// import 'leaflet/dist/leaflet.css';
// import 'leaflet-draw/dist/leaflet.draw.css';
// import 'leaflet-draw';
// import * as turf from '@turf/turf';
// import { PencilIcon, TrashIcon } from '@heroicons/react/20/solid';
// import Button from '../common/button';
// import Input from '../common/input';
// import ComboBox from '../common/combobox';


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
//                         setNewClusterData(prev => ({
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
// const AddClusters = (props) => {
//     const { cancel, changeMode, drawnItemsRef, setNewClusterData, newClusterData, editData } = props;
//     const [clusters, setClusters] = useState([]);
//     const [partitions, setPartitionData] = useState([]);
//     const [editingIndex, setEditingIndex] = useState(null);
//     const [drawingForPartitionIndex, setDrawingForPartitionIndex] = useState(null);
//     const [newPartitionData, setNewPartitionData] = useState({
//         name: '',
//         city: '',
//         area: '',
//         layer: null,
//     });
//     const [editingPartitionIndex, setEditingPartitionIndex] = useState(null);
//     const [alert, setAlert] = useState({ show: false, type: '', message: '' });
//     // const [editData, setEditData] = useState({})
//     const partitionSubmitRef = useRef(false);

//     const nameInputRef = useRef(null);
//     const mapRef = useRef();
//     // const drawnItemsRef = useRef(new L.FeatureGroup());   

//     const handleCreate = (layer) => {
//         const rawLatLngs = layer.getLatLngs()[0]; // [LatLng]

//         // Convert to [lng, lat] and close the ring
//         const latlngs = rawLatLngs.map(p => [p.lng, p.lat]);
//         const closedLatLngs = [...latlngs, latlngs[0]];

//         // ✅ Ensure at least 4 coordinates (closed ring)
//         if (closedLatLngs.length < 4) {
//             setAlert({
//                 show: true,
//                 type: 'warning',
//                 message: "Polygon must have at least 4 coordinates (first and last must be the same).",
//             });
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
//         setNewClusterData({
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

//     const latlngs = newClusterData.rawLatLngs?.map(p => [+p.lng, +p.lat]) || [];

//     if (latlngs.length > 0) {
//         const first = latlngs[0];
//         const last = latlngs[latlngs.length - 1];

//         // Check if first and last are different, then close the polygon
//         if (first[0] !== last[0] || first[1] !== last[1]) {
//             latlngs.push(first);
//         }
//     }
//     const payload = {
//         "TYPE": editingIndex ? "u" : "i",
//         "CLUSTER_NAME": newClusterData.name,
//         "CLUSTER_TYPE": "Polygon",
//         "AREA": newClusterData.area,
//         "GEOMETRY": {
//             "coordinates": [latlngs],
//             "type": "Polygon"
//         },
//         "STATE": newClusterData.state?.name,
//         "CITY": newClusterData.city
//     }
//     if (editingIndex) {
//         payload.ID = editData._id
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

//     const onSave = async (id) => {
//         try {
//             fetch(`https://dev.balert.in/api/adminUser/cluster`, {
//                 method: "POST",
//                 headers: {
//                     Accept: "application/json",
//                     "Content-Type": "application/json",
//                     Authorization: `${token}`,
//                 },
//                 body: JSON.stringify(id ? { "TYPE": "d", "ID": id } : payload)
//             })
//                 .then((res) => {
//                     if (res.ok) {
//                         onGetAllCluster()
//                         setAlert({ show: true, type: 'success', message: id ? "Cluster Deleted Successfully" : "Cluster Created Successfully" });
//                     } else {
//                         setAlert({ show: true, type: 'error', message: "Something Went Wrong" });
//                     }
//                 })
//                 .catch((err) => { console.log(err); });
//         } catch (err) { console.log(err); }

//     };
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



//     const handleFormSubmit = (e) => {
//         e.preventDefault();

//         // const form = e.target;
//         // const name = form?.name?.value;
//         // const city = form?.city?.value;
//         const { layer } = newClusterData;
//         // if (!layer || !name || !city) return;

//         // Extract updated coordinates and calculate area
//         const rawLatLngs = layer.getLatLngs()[0];
//         const latlngs = rawLatLngs.map((p) => [p.lng, p.lat]);
//         const closedLatLngs = [...latlngs, latlngs[0]];
//         const newPolygon = turf.polygon([closedLatLngs]);

//         const area = (turf.area(newPolygon) / 1e6).toFixed(2);
//         const formattedLatlngs = rawLatLngs.map((p) => ({ lat: p.lat, lng: p.lng }));
//         if (editingIndex !== null) {
//             // 1. Remove old layer from map
//             const oldLayer = clusters[editingIndex]?.layer;
//             if (oldLayer && drawnItemsRef.current.hasLayer(oldLayer)) {
//                 drawnItemsRef.current.removeLayer(oldLayer);
//             }

//             // 2. Add new edited layer to map
//             drawnItemsRef.current.addLayer(layer);
//             layer.editing?.disable();

//             // 3. Replace cluster in state
//             const updatedClusters = [...clusters];
//             updatedClusters[editingIndex] = {
//                 ...updatedClusters[editingIndex],
//                 name,
//                 city,
//                 area,
//                 latlngs: formattedLatlngs,
//                 layer,
//             };

//             //  setClusters(updatedClusters);
//             setEditingIndex(null);
//         } else {
//             // Creating new cluster
//             const id = Date.now();
//             layer.options.clusterId = id;
//             drawnItemsRef.current.addLayer(layer);

//         }
//         onSave()
//         setNewClusterData({ name: "", city: "", area: "", layer: null, state: "" });
//     };


//     const onGetAllCluster = async (e) => {
//         try {
//             fetch(`https://dev.balert.in/api/adminUser/cluster`, {
//                 method: "POST",
//                 headers: {
//                     Accept: "application/json",
//                     "Content-Type": "application/json",
//                     Authorization: `${token}`,
//                 },
//                 body: JSON.stringify({ "TYPE": "l" })
//             })
//                 .then((res) => {
//                     if (res.ok) {
//                         res.json().then((item) => {
//                             setClusters(item?.data);
//                         }).catch((err) => { console.log(err); });
//                     } else {
//                         setAlert({
//                             show: true,
//                             type: 'error',
//                             message: 'Something Went Wrong',
//                         });
//                     }
//                 })
//                 .catch((err) => { console.log(err); });
//         } catch (err) { console.log(err); }
//     };

//     const onGetAllPartitions = async (e) => {
//         try {
//             fetch(`https://dev.balert.in/api/adminUser/partition`, {
//                 method: "POST",
//                 headers: {
//                     Accept: "application/json",
//                     "Content-Type": "application/json",
//                     Authorization: `${token}`,
//                 },
//                 body: JSON.stringify({ "TYPE": "l" })
//             })
//                 .then((res) => {
//                     if (res.ok) {
//                         res.json().then((item) => {
//                             setPartitionData(item?.data);
//                         }).catch((err) => { console.log(err); });
//                     } else {
//                         setAlert({
//                             show: true,
//                             type: 'error',
//                             message: 'Something Went Wrong',
//                         });
//                     }
//                 })
//                 .catch((err) => { console.log(err); });
//         } catch (err) { console.log(err); }
//     };
//     useEffect(() => {
//         onGetAllCluster();
//         onGetAllPartitions()
//     }, [])

//     // const handleDelete = (id) => {
//     //   onSave(id)
//     //   onGetAllCluster()
//     // }

//     const handleDelete = (clusterId) => {
//         const drawnItems = drawnItemsRef.current;

//         if (drawnItems) {
//             // 1. Collect partition IDs that belong to this cluster

//             const layersToRemove = [];

//             // 2. Traverse layers and mark for removal
//             drawnItems.eachLayer(layer => {
//                 const clusterMatch = layer.options?.clusterId;
//                 const partitionMatch = layer.options?.partitionId;

//                 if (clusterMatch || partitionMatch) {
//                     console.log("Removing layer with", {
//                         clusterId: layer.options?.clusterId,
//                         partitionId: layer.options?.partitionId
//                     });
//                     layersToRemove.push(layer);
//                 } else {
//                     console.log("Skipping layer with", {
//                         clusterId: layer.options?.clusterId,
//                         partitionId: layer.options?.partitionId
//                     });
//                 }
//             });

//             // 3. Remove marked layers
//             layersToRemove.forEach(layer => {
//                 drawnItems.removeLayer(layer);
//             });
//         } else {
//             console.warn("drawnItemsRef.current is null");
//         }

//         // 4. Proceed with backend update
//         onSave(clusterId);
//         onGetAllCluster();
//     };




//     const drawStartRef = useRef(null);

//     const handleDrawClick = () => {
//         if (drawStartRef.current) drawStartRef.current();
//     };

//     // const handlePartitionDrawClick = (clusterIndex) => {
//     //     const partClusters = clusters[clusterIndex] || {}
//     //     // setEditData(partClusters)
//     //     setDrawingForPartitionIndex(clusterIndex); // Drawing a partition
//     //     if (drawStartRef.current) drawStartRef.current();
//     // };



//     const handlePartitionEdit = (id) => {
//         partitionSubmitRef.current = false;

//         const partitionIndex = partitions.findIndex(p => p._id === id);
//         if (partitionIndex === -1) return;

//         const partition = partitions[partitionIndex];
//         const coordinates = partition?.GEOMETRY?.coordinates?.[0];
//         if (!coordinates?.length) return;

//         const latlngs = coordinates.map(coord => ({ lat: coord[0], lng: coord[1] }));

//         let layer = partition.layer;

//         if (!layer) {
//             // Create new polygon layer
//             layer = L.polygon(latlngs, {
//                 color: 'yellow',
//                 weight: 2,
//                 opacity: 0.9,
//                 fillOpacity: 0.2,
//             });

//             // Attach metadata for tracking
//             layer.options.partitionId = id;
//             layer.options.clusterId = partition.FROM_CLUSTER;

//             // Save layer reference back to partitions state
//             const updatedPartitions = [...partitions];
//             updatedPartitions[partitionIndex] = { ...partition, layer };
//             setPartitionData(updatedPartitions);
//         }

//         const drawnItems = drawnItemsRef.current;

//         // Ensure only this layer is editable
//         drawnItems.eachLayer(l => {
//             if (l !== layer) drawnItems.removeLayer(l);
//         });

//         if (!drawnItems.hasLayer(layer)) {
//             drawnItems.addLayer(layer);
//         }

//         // Set visual style
//         layer.setStyle({
//             color: 'yellow',
//             weight: 2,
//             fillOpacity: 0.3,
//         });

//         layer.bringToFront();

//         // Calculate area
//         const originalCoords = latlngs.map(p => [p.lng, p.lat]);
//         const closedCoords = [...originalCoords, originalCoords[0]];

//         try {
//             const polygon = turf.polygon([closedCoords]);
//             const area = (turf.area(polygon) / 1e6).toFixed(2); // km²
//             setNewPartitionData({
//                 name: partition.PARTITION_NAME,
//                 city: partition.CITY,
//                 state: partition.STATE,
//                 area,
//                 latlngs,
//                 layer,
//             });

//             setDrawingForPartitionIndex(id);
//             setEditingPartitionIndex(id);
//         } catch (err) {
//             console.error("Invalid polygon geometry:", err);
//         }

//         // Start editing mode
//         layer.editing?.enable?.(); // Safe check if `editing` is available

//         // Bind edit handler to update data
//         layer.off('edit');
//         layer.on('edit', () => {
//             updateClusterDataFromLayer("partition", layer);
//         });

//     };




//     const handlePartitionDelete = (id) => {
//         const drawnItems = drawnItemsRef.current;

//         if (drawnItems) {
//             drawnItems.eachLayer(layer => {
//                 console.log("layer.options?.partitionId", layer.options)
//                 if (layer.options?.partitionId) {
//                     drawnItems.removeLayer(layer); // ✅ Only removes matching partition
//                 }
//             });
//         }

//         onPartSave(id); // 🔁 Call backend to persist deletion
//     };


//     const updateClusterDataFromLayer = useCallback((type, layer) => {
//         const rawLatLngs = layer.getLatLngs()[0];
//         const latlngs = rawLatLngs.map(p => [p.lng, p.lat]);
//         const closedLatLngs = [...latlngs, latlngs[0]];
//         const polygon = turf.polygon([closedLatLngs]);
//         const area = turf.area(polygon) / 1e6;
//         if (type === "cluster") {
//             setNewClusterData(prev => ({
//                 ...prev,
//                 layer,
//                 rawLatLngs,
//                 area: area.toFixed(2),
//             }));
//         } else {
//             setNewPartitionData({
//                 area: area.toFixed(2),
//                 latlngs: rawLatLngs.map(p => ({ lat: p.lat, lng: p.lng })),
//                 layer,
//             });
//         }
//     }, []);

//     return (
//         <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 px-4 sm:px-8 lg:px-16 py-10 mt-20">
//             {/* Cluster Form */}
//             <div className="space-y-8">
//                 <div className="bg-white p-8 rounded-2xl shadow-xl">
//                     <div className="flex items-center justify-between border-b pb-4 mb-6">
//                         <h2 className="text-2xl font-semibold text-gray-800">
//                             {changeMode === "update" ? "Edit Cluster" : "Add Cluster"}
//                         </h2>
//                         {changeMode !== "update" && (
//                             <button
//                                 className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition text-sm font-medium"
//                                 onClick={handleDrawClick}
//                             >
//                                 + Create Cluster
//                             </button>
//                         )}
//                     </div>

//                     <form onSubmit={handleFormSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-6">
//                         <Input
//                             title="Cluster Name"
//                             type="text"
//                             placeholder="Enter Cluster Name"
//                             value={newClusterData.name}
//                             onChange={(e) => setNewClusterData(prev => ({ ...prev, name: e.target.value }))}
//                             required
//                             ref={nameInputRef}
//                         />
//                         <Input
//                             title="City Name"
//                             type="text"
//                             placeholder="Enter City Name"
//                             value={newClusterData.city}
//                             onChange={(e) => setNewClusterData(prev => ({ ...prev, city: e.target.value }))}
//                             required
//                         />
//                         <ComboBox
//                             title="State"
//                             placeholder="Select State"
//                             data={states || []}
//                             value={newClusterData.state}
//                             onChange={(e) => setNewClusterData(prev => ({ ...prev, state: e }))}
//                         />
//                         <Input
//                             title="Area (sq. km)"
//                             type="text"
//                             value={newClusterData?.area}
//                             disabled
//                             required
//                         />
//                     </form>
//                 </div>

//                 {/* Partition Form */}
//                 {drawingForPartitionIndex !== null && newPartitionData.layer && (
//                     <div className="bg-white p-8 rounded-2xl shadow-xl space-y-6">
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
//                 )}

//                 {/* Footer Buttons */}
//                 <div className="flex justify-end gap-4 mt-4">
//                     <Button
//                         type="button"
//                         onClick={() => {
//                             if (newClusterData.layer && drawnItemsRef.current) {
//                                 drawnItemsRef.current.removeLayer(newClusterData.layer);
//                             }
//                             setNewClusterData({ name: "", city: "", area: "", state: "", layer: null });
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

// export default AddClusters;
// !=====================================================================

import React, { useEffect, useRef, useState } from "react";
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

const AddClusters = ({
  cancel,
  changeMode,
  editData,
  clusters,
  setClusters,
  drawnItemsRef,
  drawStartRef,
}) => {
  const [newClusterData, setNewClusterData] = useState({
    name: "",
    city: "",
    state: "",
    area: "",
    layer: null,
    latlngs: [],
  });

  const mapRef = useRef();

  useEffect(() => {
    if (changeMode === "update" && editData?.GEOMETRY) {
      const coords = editData.GEOMETRY.coordinates?.[0] || [];
      const latlngs = coords.map(([lng, lat]) => ({ lat, lng }));

      const polygonLayer = L.polygon(latlngs, {
        color: "#10B981",
        weight: 2,
      });
      polygonLayer.options.clusterId = editData._id;

      setTimeout(() => {
        if (drawnItemsRef.current) {
          drawnItemsRef.current.clearLayers();
          drawnItemsRef.current.addLayer(polygonLayer);

          if (polygonLayer.editing?.enable) {
            polygonLayer.editing.enable();
          }
        }
      }, 300);

      setNewClusterData({
        _id: editData._id,
        name: editData.CLUSTER_NAME,
        city: editData.CITY,
        state: editData.STATE,
        area: editData.AREA,
        layer: polygonLayer,
        latlngs,
      });
    }
  }, [editData, changeMode]);

  const handleCreate = (layer) => {
    const latlngs = layer.getLatLngs()[0];
    const coords = latlngs.map((p) => [p.lng, p.lat]);
    coords.push(coords[0]);

    const polygon = turf.polygon([coords]);
    const area = (turf.area(polygon) / 1e6).toFixed(2);

    setNewClusterData({
      ...newClusterData,
      area,
      layer,
      latlngs,
    });
  };

  const handleEdit = (layer) => {
    const latlngs = layer.getLatLngs()[0];
    const coords = latlngs.map((p) => [p.lng, p.lat]);
    coords.push(coords[0]);

    const polygon = turf.polygon([coords]);
    const area = (turf.area(polygon) / 1e6).toFixed(2);

    setNewClusterData((prev) => ({
      ...prev,
      area,
      latlngs,
      layer,
    }));
  };

  const handleDrawClick = () => drawStartRef.current?.();

  const handleSubmit = (e) => {
  e.preventDefault();

  if (!drawnItemsRef.current) {
    alert("No polygon drawn.");
    return;
  }

  const layers = drawnItemsRef.current.getLayers();
  if (layers.length === 0) {
    alert("Draw or edit a polygon before saving.");
    return;
  }

  const layer = layers[0];
  const latlngs = layer.getLatLngs()[0]; // assumes single polygon
  const coords = latlngs.map((p) => [p.lng, p.lat]);
  coords.push(coords[0]); // close polygon

  const polygon = turf.polygon([coords]);
  const area = (turf.area(polygon) / 1e6).toFixed(2); // in sq km

  const id = newClusterData._id || Date.now().toString();

  const newCluster = {
    _id: id,
    CLUSTER_NAME: newClusterData.name,
    CITY: newClusterData.city,
    STATE: newClusterData.state,
    AREA: area,
    GEOMETRY: { type: "Polygon", coordinates: [coords] },
  };

  const updated = clusters.filter((c) => c._id !== id);
  updated.push(newCluster);
  localStorage.setItem("offlineClusters", JSON.stringify(updated));
  setClusters(updated);
  cancel();
};

  return (
    // <div className="w-full h-screen flex flex-col bg-gray-50">
    <div className="w-full h-screen relative bg-gray-50">
      {/* <div className="bg-white px-6 py-4 shadow z-10"> */}
      <div className="absolute top-0 left-0 right-0 z-[999] bg-white px-6 py-4 shadow">

        <div className="flex gap-5 items-center mb-3 font-semibold">
          <ArrowLeftIcon className="h-8 text-red-600 cursor-pointer" onClick={cancel} />
          <h2 className="text-xl">{changeMode === "update" ? "Edit Cluster" : "Add Cluster"}</h2>
        </div>

       <form onSubmit={handleSubmit} className="flex flex-wrap gap-4 items-end">
          <Input
            title="Cluster Name"
            value={newClusterData.name}
            onChange={(e) =>
              setNewClusterData({ ...newClusterData, name: e.target.value })
            }
          />
          <Input
            title="City"
            value={newClusterData.city}
            onChange={(e) =>
              setNewClusterData({ ...newClusterData, city: e.target.value })
            }
          />
          <ComboBox
            title="State"
            data={states}
            value={newClusterData.state}
            onChange={(val) =>
              setNewClusterData({ ...newClusterData, state: val })
            }
          />
          <Input
            title="Area (sq. km)"
            value={newClusterData.area || ""}
            disabled
          />
          <Button title="Draw" type="button" btnType="secondary" onClick={handleDrawClick} />
          <Button title="Save" type="submit" btnType="save" />
          <Button title="Cancel" type="button" btnType="cancel" onClick={cancel} />
        </form>
      </div>

      <div className="absolute top-0 left-0 right-0 bottom-0 z-0">

        <MapContainer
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
              if (ref?.leafletElement) {
                drawnItemsRef.current = ref.leafletElement;
              } else if (ref) {
                drawnItemsRef.current = ref;
              }
            }}
          >
            <DrawControl
              onDrawStart={(fn) => (drawStartRef.current = fn)}
              onCreate={handleCreate}
              onEdit={handleEdit}
              drawnItemsRef={drawnItemsRef}
            />
          </FeatureGroup>

          {clusters.map((cluster) => {
  const coords = cluster?.GEOMETRY?.coordinates?.[0];
  if (!coords) return null;
  const latlngs = coords.map(([lng, lat]) => [lat, lng]);
  return (
    <Polygon
      key={cluster._id}
      positions={latlngs}
      pathOptions={{ color: "#EF4444", fillOpacity: 0.1 }}
    />
  );
})}
        </MapContainer>
      </div>
    </div>
  );
};

export default AddClusters;

// import React, { useCallback, useContext, useEffect, useRef, useState } from 'react';
// import { MapContainer, TileLayer, FeatureGroup, Polygon, useMap } from 'react-leaflet';
// import L from 'leaflet';
// import 'leaflet/dist/leaflet.css';
// import 'leaflet-draw/dist/leaflet.draw.css';
// import 'leaflet-draw';
// import * as turf from '@turf/turf';
// import Input from '../common/input';
// import ComboBox from '../common/combobox';
// import Button from '../common/button';
// import RootContext from '../config/rootcontext';
// import { CheckIcon } from '@heroicons/react/20/solid';
// import { ArrowLeftIcon } from '@heroicons/react/24/solid';

// const DrawControl = ({ onDrawStart, onCreate, onDelete, drawnItemsRef, onEdit }) => {
//     const map = useMap();

//     useEffect(() => {
//         const drawnItems = drawnItemsRef.current;
//         if (!map || !drawnItems) return;

//         map.addLayer(drawnItems);

//         const drawControl = new L.Control.Draw({
//             draw: {
//                 polygon: true,
//                 marker: false,
//                 circle: false,
//                 rectangle: false,
//                 polyline: false,
//                 circlemarker: false,
//             },
//             edit: {
//                 featureGroup: drawnItems,
//                 remove: true,
//             },
//         });

//         map.addControl(drawControl);

//         const handleCreated = (e) => {
//             const layer = e.layer;
//             drawnItems.addLayer(layer);
//             onCreate?.(layer);
//         };

//         const handleDeleted = (e) => {
//             e.layers.eachLayer((layer) => {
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
//                     const coords = ring.map((p) => [p.lng, p.lat]);
//                     coords.push(coords[0]);

//                     const polygon = turf.polygon([coords]);
//                     const updatedArea = turf.area(polygon) / 1e6;

//                     onEdit?.(layer);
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

// const token = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJlbXBsb3llZUlkIjoiNjc3Y2JlZWQ5MWEwMGU2ZGI0Y2NjZGE0IiwiaWF0IjoxNzQ5NzIwMzU3fQ.2q5_QyanDTK6blnTInlaYswDenMGWwbAP-Fqg47Aq4E"
// const AddZones = (props) => {
//     const {
//         editData,
//         cancel,
//         zones,
//         editingIndex,
//         changeMode,
//         setZonesPayload,
//         zonesPayload,
//         nameInputRef,
//         drawnItemsRef, states
//     } = props;
//     const polygonCoords = editData?.GEOMETRY?.coordinates?.[0]?.map(([lng, lat]) => [lat, lng]) || [];
//     const { rootContext, setRootContext } = useContext(RootContext);
//     const stepFields = [
//         ['name', 'city', 'state'],
//         ['description', 'regionCode'],
//         ['area']
//     ];
//     const [step, setStep] = useState(0);
//     const [errors, setErrors] = useState({});
//     const steps = ["Zone Info", "Details", "Review"];
//     const totalSteps = steps.length;
//     const [isFinalStepComplete, setIsFinalStepComplete] = useState(false);


//     const validateStep = () => {
//         const currentFields = stepFields[step];
//         const newErrors = {};
//         currentFields.forEach((key) => {
//             const val = zonesPayload?.[key];
//             if (val === undefined || val === null || val === '') {
//                 newErrors[key] = 'This field is required';
//             }
//         });
//         setErrors(newErrors);
//         return Object.keys(newErrors).length === 0;
//     };
//     const handleCreate = (layer) => {
//         const rawLatLngs = layer.getLatLngs()[0];
//         const latlngs = rawLatLngs.map(p => [p.lng, p.lat]);
//         const closedLatLngs = [...latlngs, latlngs[0]];
//         let newPolygon;
//         try {
//             newPolygon = turf.polygon([closedLatLngs]);
//         } catch (err) {
//             setRootContext((prevContext) => ({
//                 ...prevContext,
//                 toast: {
//                     show: true,
//                     dismiss: true,
//                     type: "error",
//                     title: "Failed",
//                     message: "Invalid polygon: " + err.message,
//                 },
//             }));
//             drawnItemsRef.current.removeLayer(layer);
//             return;
//         }

//         const area = turf.area(newPolygon) / 1e6; // in sq km


//         // ✅ CASE 2: Creating a Main Zone
//         for (const existing of zones) {
//             const existingLatlngs = existing.GEOMETRY?.coordinates?.[0];
//             if (!existingLatlngs) continue;

//             const closedExisting = [...existingLatlngs, existingLatlngs[0]];
//             const existingPolygon = turf.polygon([closedExisting]);

//             if (
//                 turf.booleanIntersects(newPolygon, existingPolygon) ||
//                 turf.booleanContains(newPolygon, existingPolygon) ||
//                 turf.booleanContains(existingPolygon, newPolygon)
//             ) {
//                 setRootContext((prevContext) => ({
//                     ...prevContext,
//                     toast: {
//                         show: true,
//                         dismiss: true,
//                         type: "warning",
//                         title: "Failed",
//                         message: 'This cluster overlaps with an existing cluster.',
//                     },
//                 }));
//                 drawnItemsRef.current.removeLayer(layer);
//                 return;
//             }
//         }

//         // ✅ Valid cluster creation
//         const formattedLatlngs = rawLatLngs.map(p => [p.lat, p.lng]);
//         setZonesPayload({
//             layer,
//             rawLatLngs,
//             area: area.toFixed(2),
//             latlngs: formattedLatlngs,
//         });
//     };

//     const next = () => {
//         if (step === 0 && !zonesPayload?.layer) {
//             setRootContext((prevContext) => ({
//                 ...prevContext,
//                 toast: {
//                     show: true,
//                     dismiss: true,
//                     type: "error",
//                     title: "Missing Zone",
//                     message: "Please create a zone before proceeding.",
//                 },
//             }));
//             return;
//         }
//         if (validateStep()) {
//             if (step === totalSteps - 1) {
//                 setIsFinalStepComplete(true);
//             } else {
//                 setStep(step + 1);
//             }
//         }

//     };

//     const back = () => {
//         // If on final step and marked as complete, just uncheck it
//         if (step === totalSteps - 1 && isFinalStepComplete) {
//             setIsFinalStepComplete(false);
//         }
//         // Otherwise, go one step back
//         else if (step > 0) {
//             setStep(step - 1);
//             setIsFinalStepComplete(false);
//         }
//     };

//     const updateZoneDataFromLayer = useCallback((type, layer) => {
//         const rawLatLngs = layer.getLatLngs()[0];
//         const latlngs = rawLatLngs.map(p => [p.lng, p.lat]);
//         const closedLatLngs = [...latlngs, latlngs[0]];
//         const polygon = turf.polygon([closedLatLngs]);
//         const area = turf.area(polygon) / 1e6;
//         setZonesPayload(prev => ({
//             ...prev,
//             layer,
//             rawLatLngs,
//             area: area.toFixed(2),
//         }));
//     }, []);

//     const latlngs = zonesPayload.rawLatLngs?.map(p => [+p.lng, +p.lat]) || [];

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
//         "ZONE_NAME": zonesPayload.name,
//         "CLUSTER_TYPE": "Polygon",
//         "AREA": zonesPayload.area,
//         "STATE": zonesPayload.state,
//         "GEOMETRY": {
//             "coordinates": [latlngs],
//             "type": "Polygon"
//         }
//     }
//     if (editingIndex) {
//         payload.ID = editData._id
//     }


//     const handleFormSubmit = (e) => {
//         e.preventDefault();
//         if (!zonesPayload?.layer) {
//             setRootContext((prevContext) => ({
//                 ...prevContext,
//                 toast: {
//                     show: true,
//                     dismiss: true,
//                     type: "error",
//                     title: "Missing Zone",
//                     message: "Please create a zone before submitting.",
//                 },
//             }));
//             return;
//         }
//         const form = e.target;
//         const name = form.name.value;
//         const { layer } = zonesPayload;

//         if (!layer || !name) return;

//         // Extract updated coordinates and calculate area
//         const rawLatLngs = layer.getLatLngs()[0];
//         const latlngs = rawLatLngs.map((p) => [p.lng, p.lat]);
//         const closedLatLngs = [...latlngs, latlngs[0]];
//         const newPolygon = turf.polygon([closedLatLngs]);

//         const area = (turf.area(newPolygon) / 1e6).toFixed(2);
//         const formattedLatlngs = rawLatLngs.map((p) => ({ lat: p.lat, lng: p.lng }));

//         if (editingIndex !== null) {
//             // 1. Remove old layer from map
//             const oldLayer = zones[editingIndex]?.layer;
//             if (oldLayer && drawnItemsRef.current.hasLayer(oldLayer)) {
//                 drawnItemsRef.current.removeLayer(oldLayer);
//             }

//             // 2. Add new edited layer to map
//             drawnItemsRef.current.addLayer(layer);
//             layer.editing?.disable();

//             // 3. Replace cluster in state
//             const updatedZones = [...zones];
//             updatedZones[editingIndex] = {
//                 ...updatedZones[editingIndex],
//                 name,
//                 area,
//                 latlngs: formattedLatlngs,
//                 layer,
//             };

//             //  setZones(updatedZones);
//             // setEditingIndex(null);
//         } else {
//             // Creating new cluster
//             const id = Date.now();
//             layer.options.clusterId = id;
//             drawnItemsRef.current.addLayer(layer);

//         }
//         // onSave()
//         setZonesPayload({ name: "", city: "", area: "", layer: null, state: "" });
//     };
//     const drawStartRef = useRef(null);

//     const handleDrawClick = () => {
//         if (drawStartRef.current) drawStartRef.current();
//     };

//     useEffect(() => {
//         if (changeMode === "update") {
//             setStep(steps.length - 1); // Go to last step
//             setIsFinalStepComplete(true); // Mark final step as complete
//         }
//     }, [changeMode]);

//     return (
//         <div className='p-4 mt-16'>
//             <div className="flex items-center justify-between mb-4">
//                 <div className="flex gap-5 place-items-center mb-3 font-semibold">
//                     <ArrowLeftIcon className="h-8 hover:cursor-pointer fill-red-600" onClick={cancel} />
//                     <span className="font-bold text-2xl">{changeMode === "update" ? "Edit Zone" : "Add Zone"}</span>
//                 </div>
//                 {changeMode !== "update" && (
//                     <button
//                         className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition text-sm font-medium"
//                         onClick={handleDrawClick}
//                     >
//                         + Create Zone
//                     </button>
//                 )}
//             </div>
//             <div className='w-full h-[400px] flex flex-col sm:flex-row justify-between gap-5 '>
//                 <div className="w-full rounded-md sm:w-1/2">
//                     {/* Progress Bar and Stepper */}
//                     <div className="relative w-full mb-6">
//                         <div className="flex justify-between relative z-20">
//                             {steps.map((label, index) => {
//                                 const isCompleted =
//                                     index < step || (index === step && step === totalSteps - 1 && isFinalStepComplete);
//                                 const isActive = index === step && !isCompleted;

//                                 return (
//                                     <div key={index} className="flex flex-col items-center w-1/5 relative">
//                                         <div
//                                             className={`w-8 h-8 flex items-center justify-center rounded-full border-2 text-sm font-semibold z-10 bg-white transition-colors duration-300 ${isCompleted
//                                                 ? "border-green-500 text-white"
//                                                 : isActive
//                                                     ? "border-orange-500 text-orange-500"
//                                                     : "border-gray-300 text-gray-400"
//                                                 }`}
//                                         >
//                                             {isCompleted ? <CheckIcon className='w-5 h-5 font-semibold text-green-500 fill:green-300' /> : index + 1}
//                                         </div>
//                                         <span
//                                             className={`mt-2 text-xs text-center ${isActive
//                                                 ? "text-orange-600 font-medium"
//                                                 : isCompleted
//                                                     ? "text-green-600"
//                                                     : "text-gray-500"
//                                                 }`}
//                                         >
//                                             {label}
//                                         </span>
//                                     </div>
//                                 );
//                             })}
//                         </div>

//                         {/* Background Bar */}
//                         <div
//                             className="absolute top-4 h-1 bg-gray-200 z-0 rounded-full"
//                             style={{
//                                 left: "10%", // start from center of first step
//                                 width: "80%", // span across the space between step centers
//                             }}
//                         />
//                         {/* Progress Bar */}
//                         <div
//                             className="absolute top-4 h-1 z-10 rounded-full transition-all duration-300"
//                             style={{
//                                 left: "10%",
//                                 width: `${(step / (totalSteps - 1)) * 80}%`, // proportional fill within 80%
//                                 backgroundColor:
//                                     step === totalSteps - 1
//                                         ? "#10b981"
//                                         : step === totalSteps - 2
//                                             ? "#f59e0b"
//                                             : "#f97316",
//                             }}
//                         />
//                     </div>

//                     {/* Step Content */}
//                     <form onSubmit={handleFormSubmit} className="bg-white p-4 rounded-lg shadow-lg space-y-4">
//                         {step === 0 && (
//                             <>
//                                 <Input title="Zone Name" disabled={step === 0 && !zonesPayload?.layer} value={zonesPayload.name} onChange={(e) => setZonesPayload((prev) => ({ ...prev, name: e.target.value }))} required={true} error={errors.name} />
//                                 <Input title="City Name" disabled={step === 0 && !zonesPayload?.layer} value={zonesPayload.city} onChange={(e) => setZonesPayload((prev) => ({ ...prev, city: e.target.value }))} required={true} error={errors.city} />
//                                 <ComboBox title="State" disabled={step === 0 && !zonesPayload?.layer} value={zonesPayload.state} placeholder="Enter State" data={states || []} onChange={(val) => setZonesPayload((prev) => ({ ...prev, state: val }))} />
//                                 {errors.state && <div className="text-red-500 text-xs">{errors.state}</div>}
//                             </>
//                         )}

//                         {step === 1 && (
//                             <>
//                                 <Input title="Description" value={zonesPayload.description || ''} onChange={(e) => setZonesPayload((prev) => ({ ...prev, description: e.target.value }))} error={errors.description} />
//                                 <Input title="Region Code" value={zonesPayload.regionCode || ''} onChange={(e) => setZonesPayload((prev) => ({ ...prev, regionCode: e.target.value }))} error={errors.regionCode} />
//                             </>
//                         )}

//                         {step === 2 && (
//                             <div className="space-y-2 text-sm text-gray-700">
//                                 <p><strong>Zone:</strong> {zonesPayload?.name}</p>
//                                 <p><strong>City:</strong> {zonesPayload?.city}</p>
//                                 <p><strong>State:</strong> {zonesPayload?.state}</p>
//                                 <p><strong>Description:</strong> {zonesPayload?.description || '-'}</p>
//                                 <p><strong>Region Code:</strong> {zonesPayload?.regionCode || '-'}</p>
//                                 <p><strong>Area:</strong> {zonesPayload?.area || '-'} sq. km</p>
//                             </div>
//                         )}

//                         <div className="flex justify-between pt-4">
//                             <Button onClick={back} disabled={step === 0} type="button" btnType="cancel" title="Back" />

//                             {!isFinalStepComplete ? (
//                                 <Button onClick={next} type="button" btnType="save" title={`${step === totalSteps - 1 ? "Next" : "Next"}`} />
//                             ) : (
//                                 <Button type={"submit"} btnType="save" title="Submit" />
//                             )}
//                         </div>
//                     </form>
//                 </div>
//                 <div className='w-full rounded-md sm:w-1/2'>
//                     <MapContainer
//                         center={polygonCoords[0] || [17.385, 78.4867]}
//                         zoom={changeMode === "update" ? 13 : 12}
//                         style={{ height: '400px', width: '100%' }}
//                         whenCreated={(map) => (mapRef.current = map)}
//                         dragging={false}
//                         doubleClickZoom={false}
//                         zoomControl={false}
//                         attributionControl={false}
//                     >
//                         <TileLayer
//                             attribution='© OpenStreetMap contributors'
//                             url='https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png'
//                         />
//                         <FeatureGroup>
//                             <DrawControl
//                                 onDrawStart={(fn) => (drawStartRef.current = fn)}
//                                 onCreate={handleCreate}
//                                 onDelete={() => { }}
//                                 drawnItemsRef={drawnItemsRef}
//                                 onEdit={updateZoneDataFromLayer}
//                             />
//                         </FeatureGroup>
//                         {zones.map((zone, index) => {
//                             return (
//                                 <React.Fragment key={index}>
//                                     <Polygon
//                                         positions={zone.GEOMETRY.coordinates[0].map(([lng, lat]) => [lat, lng])}

//                                     />
//                                 </React.Fragment>
//                             );
//                         })}

//                     </MapContainer>
//                 </div>
//             </div >
//         </div >
//     );
// };

// export default AddZones;
// !----------------------------------------------------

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
  "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", "Chhattisgarh",
  "Goa", "Gujarat", "Haryana", "Himachal Pradesh", "Jharkhand",
  "Karnataka", "Kerala", "Madhya Pradesh", "Maharashtra", "Manipur",
  "Meghalaya", "Mizoram", "Nagaland", "Odisha", "Punjab",
  "Rajasthan", "Sikkim", "Tamil Nadu", "Telangana", "Tripura",
  "Uttar Pradesh", "Uttarakhand", "West Bengal"
];

const DrawControl = ({ onDrawStart, onCreate, onEdit, drawnItemsRef }) => {
  const map = useMap();

  useEffect(() => {
    const drawnItems = drawnItemsRef.current;
    if (!map || !drawnItems) return;

    map.addLayer(drawnItems);

    const drawControl = new L.Control.Draw({
      draw: {
        polygon: true,
        marker: false,
        circle: false,
        rectangle: false,
        polyline: false,
        circlemarker: false,
      },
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
        shapeOptions: { color: "#3B82F6", weight: 2, ...options },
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

const AddZones = ({
  cancel,
  changeMode,
  editData,
  zones,
  setZones,
  drawnItemsRef,
  drawStartRef,
}) => {
  const [zoneData, setZoneData] = useState({
    name: "",
    city: "",
    state: "",
    area: "",
    layer: null,
    latlngs: [],
  });

  const mapRef = useRef();

  useEffect(() => {
    const saved = localStorage.getItem("offlineZones");
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) setZones(parsed);
      } catch (e) {
        console.error("Invalid zone data in localStorage");
      }
    }
  }, []);

  useEffect(() => {
    if (changeMode === "update" && editData?.GEOMETRY) {
      const coords = editData.GEOMETRY.coordinates?.[0] || [];
      const latlngs = coords.map(([lng, lat]) => ({ lat, lng }));

      const polygonLayer = L.polygon(latlngs, {
        color: "#3B82F6",
        weight: 2,
      });
      polygonLayer.options.zoneId = editData._id;

      setTimeout(() => {
        if (drawnItemsRef.current) {
          drawnItemsRef.current.clearLayers();
          drawnItemsRef.current.addLayer(polygonLayer);

          if (polygonLayer.editing?.enable) {
            polygonLayer.editing.enable();
          }
        }
      }, 300);

      setZoneData({
        _id: editData._id,
        name: editData.ZONE_NAME,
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

    setZoneData({
      ...zoneData,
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

    setZoneData((prev) => ({
      ...prev,
      area,
      latlngs,
      layer,
    }));
  };

  const handleDrawClick = () => {
    if (drawStartRef?.current) drawStartRef.current();
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const id = zoneData._id || Date.now().toString();
    const latlngs = zoneData.layer?.getLatLngs?.()[0] || zoneData.latlngs;
    const coordinates = latlngs.map((p) => [p.lng, p.lat]);
    coordinates.push(coordinates[0]);

    const polygon = turf.polygon([coordinates]);
    const area = (turf.area(polygon) / 1e6).toFixed(2);

    const newZone = {
      _id: id,
      ZONE_NAME: zoneData.name,
      CITY: zoneData.city,
      STATE: zoneData.state,
      AREA: area,
      GEOMETRY: { type: "Polygon", coordinates: [coordinates] },
    };

    const updated = zones.filter((z) => z._id !== id);
    updated.push(newZone);
    localStorage.setItem("offlineZones", JSON.stringify(updated));
    setZones(updated);
    cancel();
  };

  return (
    <div className="w-full h-screen flex flex-col bg-gray-50">
      <div className="bg-white px-6 py-4 shadow z-10">
        <div className="flex gap-5 items-center mb-3 font-semibold">
          <ArrowLeftIcon className="h-8 text-red-600 cursor-pointer" onClick={cancel} />
          <h2 className="text-xl">{changeMode === "update" ? "Edit Zone" : "Add Zone"}</h2>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-wrap gap-4 items-end">
          <Input
            title="Zone Name"
            value={zoneData.name}
            onChange={(e) =>
              setZoneData({ ...zoneData, name: e.target.value })
            }
          />
          <Input
            title="City"
            value={zoneData.city}
            onChange={(e) =>
              setZoneData({ ...zoneData, city: e.target.value })
            }
          />
          <ComboBox
            title="State"
            data={states}
            value={zoneData.state}
            onChange={(val) =>
              setZoneData({ ...zoneData, state: val })
            }
          />
          <Input
            title="Area (sq. km)"
            value={zoneData.area || ""}
            disabled
          />
          <Button title="Draw" type="button" btnType="secondary" onClick={handleDrawClick} />
          <Button title="Save" type="submit" btnType="save" />
          <Button title="Cancel" type="button" btnType="cancel" onClick={cancel} />
        </form>
      </div>

      <div className="flex-1">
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
              onDrawStart={(fn) => {
                if (drawStartRef) drawStartRef.current = fn;
              }}
              onCreate={handleCreate}
              onEdit={handleEdit}
              drawnItemsRef={drawnItemsRef}
            />
          </FeatureGroup>

          {zones.map((zone) => {
            const coords = zone?.GEOMETRY?.coordinates?.[0];
            if (!coords) return null;

            const latlngs = coords.map(([lng, lat]) => [lat, lng]);
            return (
              <Polygon
                key={zone._id}
                positions={latlngs}
                pathOptions={{ color: "#3B82F6", fillOpacity: 0.1 }}
              />
            );
          })}
        </MapContainer>
      </div>
    </div>
  );
};

export default AddZones;

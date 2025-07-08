import React, { useCallback, useEffect, useRef, useState } from 'react';
import { MapContainer, TileLayer, FeatureGroup, Polygon, useMap, } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import 'leaflet-draw/dist/leaflet.draw.css';
import 'leaflet-draw';
import * as turf from '@turf/turf';
import { PencilIcon, TrashIcon } from '@heroicons/react/20/solid';
import ComboBox from '../components/common/combobox';
import Input from '../components/common/input';
import Button from '../components/common/button';


const DrawControl = ({ onDrawStart, onCreate, onDelete, drawnItemsRef, onEdit }) => {
    const map = useMap();

    useEffect(() => {
        const drawnItems = drawnItemsRef.current;
        if (!map || !drawnItems) return;

        map.addLayer(drawnItems);

        const drawControl = new L.Control.Draw({
            draw: false,
            edit: {
                featureGroup: drawnItems,
                remove: false,
            },
        });

        map.addControl(drawControl);

        const handleCreated = (e) => {
            const layer = e.layer;
            drawnItems.addLayer(layer);
            onCreate?.(layer);
        };

        // const handleDeleted = (e) => {
        //   onDelete?.(e);
        // };

        const handleDeleted = (e) => {
            e.layers.eachLayer(layer => {
                const partitionId = layer.options?.partitionId;
                const clusterId = layer.options?.clusterId;

                if (partitionId) {
                    onDelete?.(partitionId);
                } else if (clusterId) {
                    onDelete?.(clusterId);
                }
            });
        };


        const handleEdited = (e) => {
            e.layers.eachLayer((layer) => {
                try {
                    const latlngs = layer.getLatLngs();
                    if (!latlngs?.length) return;

                    const ring = Array.isArray(latlngs[0]) ? latlngs[0] : latlngs;
                    const coords = ring.map(p => [p.lng, p.lat]);
                    coords.push(coords[0]); // Close polygon

                    const polygon = turf.polygon([coords]);
                    const updatedArea = turf.area(polygon) / 1e6;

                    // Check if it's a cluster or partition
                    if (layer.options?.partitionId) {
                        setNewPartitionData(prev => ({
                            ...prev,
                            layer,
                            latlngs: ring.map(p => ({ lat: p.lat, lng: p.lng })),
                            area: updatedArea.toFixed(2),
                        }));
                    } else {
                        setZonesPayload(prev => ({
                            ...prev,
                            layer,
                            rawLatLngs: ring,
                            area: updatedArea.toFixed(2),
                        }));
                    }

                    console.log("Edited polygon area updated:", updatedArea.toFixed(2), "km²");
                } catch (err) {
                    console.error("Error calculating area on edit:", err);
                }
            });
        };




        map.on(L.Draw.Event.CREATED, handleCreated);
        map.on(L.Draw.Event.EDITED, handleEdited);
        map.on(L.Draw.Event.DELETED, handleDeleted);

        onDrawStart((options = {}, partitionIndex = null) => {
            const drawPolygon = new L.Draw.Polygon(map, {
                shapeOptions: {
                    color: partitionIndex !== null ? 'green' : '#3388ff',
                    weight: 2,
                    ...options,
                },
            });
            drawPolygon.enable();
        });

        return () => {
            map.off(L.Draw.Event.CREATED, handleCreated);
            map.off(L.Draw.Event.EDITED, handleEdited);
            map.off(L.Draw.Event.DELETED, handleDeleted);
            map.removeControl(drawControl);
            map.removeLayer(drawnItems);
        };
    }, [map, onDrawStart, onCreate, onDelete, drawnItemsRef, onEdit]);

    return null;
};

const token = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJlbXBsb3llZUlkIjoiNjc3Y2JlZWQ5MWEwMGU2ZGI0Y2NjZGE0IiwiaWF0IjoxNzQ5NzIwMzU3fQ.2q5_QyanDTK6blnTInlaYswDenMGWwbAP-Fqg47Aq4E"
const Zones = () => {
    const [zones, setZones] = useState([]);
    const [zonesPayload, setZonesPayload] = useState({
        name: "",
        city: "",
        area: "",
        state: ""
    });
    const [editingIndex, setEditingIndex] = useState(null);
    const [alert, setAlert] = useState({ show: false, type: '', message: '' });
    const [editData, setEditData] = useState({})
    const nameInputRef = useRef(null);
    const mapRef = useRef();
    const drawnItemsRef = useRef(new L.FeatureGroup());

    const handleCreate = (layer) => {
        const rawLatLngs = layer.getLatLngs()[0];
        const latlngs = rawLatLngs.map(p => [p.lng, p.lat]);
        const closedLatLngs = [...latlngs, latlngs[0]];
        let newPolygon;
        try {
            newPolygon = turf.polygon([closedLatLngs]);
        } catch (err) {
            setAlert({
                show: true,
                type: 'error',
                message: "Invalid polygon: " + err.message,
            });
            drawnItemsRef.current.removeLayer(layer);
            return;
        }

        const area = turf.area(newPolygon) / 1e6; // in sq km


        // ✅ CASE 2: Creating a Main Zone
        for (const existing of zones) {
            const existingLatlngs = existing.GEOMETRY?.coordinates?.[0];
            if (!existingLatlngs) continue;

            const closedExisting = [...existingLatlngs, existingLatlngs[0]];
            const existingPolygon = turf.polygon([closedExisting]);

            if (
                turf.booleanIntersects(newPolygon, existingPolygon) ||
                turf.booleanContains(newPolygon, existingPolygon) ||
                turf.booleanContains(existingPolygon, newPolygon)
            ) {
                setAlert({
                    show: true,
                    type: 'warning',
                    message: 'This cluster overlaps with an existing cluster.',
                });
                drawnItemsRef.current.removeLayer(layer);
                return;
            }
        }

        // ✅ Valid cluster creation
        const formattedLatlngs = rawLatLngs.map(p => [p.lat, p.lng]);
        setZonesPayload({
            layer,
            rawLatLngs,
            area: area.toFixed(2),
            latlngs: formattedLatlngs,
        });

        setTimeout(() => {
            if (nameInputRef.current) nameInputRef.current.focus();
            const input = document.querySelector("#partitionNameInput");
            if (input) input.focus();
        }, 0);
    };

    const latlngs = zonesPayload.rawLatLngs?.map(p => [+p.lng, +p.lat]) || [];

    if (latlngs.length > 0) {
        const first = latlngs[0];
        const last = latlngs[latlngs.length - 1];

        // Check if first and last are different, then close the polygon
        if (first[0] !== last[0] || first[1] !== last[1]) {
            latlngs.push(first);
        }
    }
    const payload = {
        "TYPE": editingIndex ? "u" : "i",
        "ZONE_NAME": zonesPayload.name,
        "CLUSTER_TYPE": "Polygon",
        "AREA": zonesPayload.area,
        "STATE": zonesPayload.state,
        "GEOMETRY": {
            "coordinates": [latlngs],
            "type": "Polygon"
        }
    }
    if (editingIndex) {
        payload.ID = editData._id
    }

    const onSave = async (id) => {
        try {
            fetch(`https://dev.balert.in/api/adminUser/zones`, {
                method: "POST",
                headers: {
                    Accept: "application/json",
                    "Content-Type": "application/json",
                    Authorization: `${token}`,
                },
                body: JSON.stringify(id ? { "TYPE": "d", "ID": id } : payload)
            })
                .then((res) => {
                    if (res.ok) {
                        onGetAllZones()
                        setAlert({ show: true, type: 'success', message: id ? "Zone Deleted Successfully" : "Zone Created Successfully" });
                    } else {
                        setAlert({ show: true, type: 'error', message: "Something Went Wrong" });
                    }
                })
                .catch((err) => { console.log(err); });
        } catch (err) { console.log(err); }

    };

    const handleFormSubmit = (e) => {
        e.preventDefault();
        const form = e.target;
        const name = form.name.value;
        const { layer } = zonesPayload;

        if (!layer || !name) return;

        // Extract updated coordinates and calculate area
        const rawLatLngs = layer.getLatLngs()[0];
        const latlngs = rawLatLngs.map((p) => [p.lng, p.lat]);
        const closedLatLngs = [...latlngs, latlngs[0]];
        const newPolygon = turf.polygon([closedLatLngs]);

        const area = (turf.area(newPolygon) / 1e6).toFixed(2);
        const formattedLatlngs = rawLatLngs.map((p) => ({ lat: p.lat, lng: p.lng }));

        if (editingIndex !== null) {
            // 1. Remove old layer from map
            const oldLayer = zones[editingIndex]?.layer;
            if (oldLayer && drawnItemsRef.current.hasLayer(oldLayer)) {
                drawnItemsRef.current.removeLayer(oldLayer);
            }

            // 2. Add new edited layer to map
            drawnItemsRef.current.addLayer(layer);
            layer.editing?.disable();

            // 3. Replace cluster in state
            const updatedZones = [...zones];
            updatedZones[editingIndex] = {
                ...updatedZones[editingIndex],
                name,
                area,
                latlngs: formattedLatlngs,
                layer,
            };

            //  setZones(updatedZones);
            setEditingIndex(null);
        } else {
            // Creating new cluster
            const id = Date.now();
            layer.options.clusterId = id;
            drawnItemsRef.current.addLayer(layer);

        }
        onSave()
        setZonesPayload({ name: "", city: "", area: "", layer: null, state: "" });
    };

    const onGetAllZones = async (e) => {
        try {
            fetch(`https://dev.balert.in/api/adminUser/zones`, {
                method: "POST",
                headers: {
                    Accept: "application/json",
                    "Content-Type": "application/json",
                    Authorization: `${token}`,
                },
                body: JSON.stringify({ "TYPE": "l" })
            })
                .then((res) => {
                    if (res.ok) {
                        res.json().then((item) => {
                            setZones(item?.data);
                        }).catch((err) => { console.log(err); });
                    } else {
                        setAlert({
                            show: true,
                            type: 'error',
                            message: 'Something Went Wrong',
                        });
                    }
                })
                .catch((err) => { console.log(err); });
        } catch (err) { console.log(err); }
    };

    useEffect(() => {
        onGetAllZones();
    }, [])

    const handleEdit = (index) => {
        const clusterToEdit = zones[index];
        setEditData(clusterToEdit)
        const { GEOMETRY } = clusterToEdit;
        const coordinates = GEOMETRY?.coordinates?.[0];

        if (!coordinates) return;

        const latlngs = coordinates.map(coord => ({ lat: coord[1], lng: coord[0] }));

        const polygonLayer = L.polygon(latlngs, {
            color: 'orange',
            weight: 2,
        });

        // Remove existing layer with same ID if any
        drawnItemsRef.current.eachLayer(layer => {
            if (layer.options.clusterId === clusterToEdit._id) {
                drawnItemsRef.current.removeLayer(layer);
            }
        });

        // Add new layer with reference ID for tracking

        polygonLayer.options.clusterId = clusterToEdit._id;
        polygonLayer.editing.enable();

        // 🆕 Add edit event listener to update area after editing
        polygonLayer.on('edit', () => {
            updateZoneDataFromLayer("cluster", polygonLayer);
        });

        drawnItemsRef.current.addLayer(polygonLayer);


        setZonesPayload({
            name: clusterToEdit.ZONE_NAME,
            area: clusterToEdit.AREA,
            layer: polygonLayer,
            state: clusterToEdit.STATE,
            rawLatLngs: latlngs,
        });

        setEditingIndex(index);
        setTimeout(() => {
            if (nameInputRef.current) nameInputRef.current.focus();
        }, 100);
    };

    const handleDelete = (clusterId) => {
        const drawnItems = drawnItemsRef.current;

        if (drawnItems) {
            // 1. Collect partition IDs that belong to this cluster

            const layersToRemove = [];

            // 2. Traverse layers and mark for removal
            drawnItems.eachLayer(layer => {
                const clusterMatch = layer.options?.clusterId;
                const partitionMatch = layer.options?.partitionId;

                if (clusterMatch || partitionMatch) {
                    console.log("Removing layer with", {
                        clusterId: layer.options?.clusterId,
                        partitionId: layer.options?.partitionId
                    });
                    layersToRemove.push(layer);
                } else {
                    console.log("Skipping layer with", {
                        clusterId: layer.options?.clusterId,
                        partitionId: layer.options?.partitionId
                    });
                }
            });

            // 3. Remove marked layers
            layersToRemove.forEach(layer => {
                drawnItems.removeLayer(layer);
            });
        } else {
            console.warn("drawnItemsRef.current is null");
        }

        // 4. Proceed with backend update
        onSave(clusterId);
        onGetAllZones();
    };

    const drawStartRef = useRef(null);

    const handleDrawClick = () => {
        if (drawStartRef.current) drawStartRef.current();
    };

    const updateZoneDataFromLayer = useCallback((type, layer) => {
        const rawLatLngs = layer.getLatLngs()[0];
        const latlngs = rawLatLngs.map(p => [p.lng, p.lat]);
        const closedLatLngs = [...latlngs, latlngs[0]];
        const polygon = turf.polygon([closedLatLngs]);
        const area = turf.area(polygon) / 1e6;
        setZonesPayload(prev => ({
            ...prev,
            layer,
            rawLatLngs,
            area: area.toFixed(2),
        }));
    }, []);
    const states = [
        "Andhra Pradesh",
        "Arunachal Pradesh",
        "Assam",
        "Bihar",
        "Chhattisgarh",
        "Goa",
        "Gujarat",
        "Haryana",
        "Himachal Pradesh",
        "Jharkhand",
        "Karnataka",
        "Kerala",
        "Madhya Pradesh",
        "Maharashtra",
        "Manipur",
        "Meghalaya",
        "Mizoram",
        "Nagaland",
        "Odisha",
        "Punjab",
        "Rajasthan",
        "Sikkim",
        "Tamil Nadu",
        "Telangana",
        "Tripura",
        "Uttar Pradesh",
        "Uttarakhand",
        "West Bengal"
    ];

    return (
        <div className='flex flex-col sm:flex-row gap-5 justify-between p-5 ml-16 mt-16'>
            <div>
                <div className="">
                    <div className="flex items-center justify-between mb-4">
                        <h2 className="text-lg font-semibold">Add Zones</h2>
                        <button
                            className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700"
                            onClick={handleDrawClick}
                        >
                            + Create Zones
                        </button>

                    </div>

                    <form
                        onSubmit={handleFormSubmit}
                        className="w-full flex flex-col sm:flex-row gap-5 bg-white p-6 rounded-lg shadow-lg w-full items-center"
                    >
                        <Input
                            title={"Cluster Name"}
                            type={"text"}
                            placeholder={"Enter Cluster Name"}
                            value={zonesPayload.name}
                            onChange={(e) => setZonesPayload((prev) => ({ ...prev, name: e.target.value }))}
                            required={true}
                            ref={nameInputRef}
                        />
                        <div>
                            <ComboBox title={"State"} value={zonesPayload.state} placeholder={"Enter State"} data={states || []} onChange={(e) =>
                                setZonesPayload((prev) => ({ ...prev, state: e }))} />
                        </div>
                        <Input
                            title={"Area (sq. km)"}
                            type={"text"}
                            value={zonesPayload?.area}
                            required={true}
                            disabled={true}
                        />
                        <div className="flex justify-end gap-3">
                            <button
                                type="button"
                                onClick={() => {
                                    if (zonesPayload.layer && drawnItemsRef.current) {
                                        drawnItemsRef.current.removeLayer(zonesPayload.layer);
                                    }
                                    setZonesPayload({ name: "", city: "", area: "", layer: null });
                                }}
                                className="bg-gray-200 px-4 py-2 rounded hover:bg-gray-300"
                            >
                                Cancel
                            </button>
                           <Button type={"submit"} btnType={"save"} title={"Save"} />
                        </div>
                    </form>
                </div>
                {/* <div className="mt-6">
                    <h2 className="text-lg font-bold mb-2">Zones</h2>
                    {zones && zones.length > 0 ? (
                        <table className="min-w-full text-xs border border-gray-100">
                            <thead className="bg-gray-50 text-gray-600">
                                <tr>
                                    <th className="p-2 text-left">Name</th>
                                    <th className="p-2 text-left">Area (km²)</th>
                                    <th className="p-2 text-left">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {zones.map((zone, index) => (
                                    <tr key={index} className="border-t">
                                        <td className="p-2">{zone.ZONE_NAME}</td>
                                        <td className="p-2">{zone.AREA}</td>
                                        <td className="p-2 flex gap-2">
                                            <PencilIcon
                                                onClick={() => handleEdit(index)}
                                                className="h-4 fill-yellow-500 hover:fill-yellow-700 cursor-pointer"
                                            />
                                            <TrashIcon
                                                onClick={() => handleDelete(zone._id)}
                                                className="h-4 fill-red-500 hover:fill-red-700 cursor-pointer"
                                            />
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    ) : (
                        <p className="text-xs italic text-gray-400">No Zones added yet.</p>
                    )}
                </div> */}
            </div>

            <div className='w-full sm:w-[40%]'>
                <MapContainer
                    center={[17.3871, 78.49167]}
                    zoom={7}
                    style={{ height: '400px', width: '100%' }}
                    whenCreated={(mapInstance) => { mapRef.current = mapInstance; }}
                >
                    <TileLayer
                        attribution='© OpenStreetMap contributors'
                        url='https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png'
                    />
                    <FeatureGroup>
                        <DrawControl
                            onDrawStart={(fn) => (drawStartRef.current = fn)}
                            onCreate={handleCreate}
                            onDelete={() => { }}
                            drawnItemsRef={drawnItemsRef}
                            onEdit={updateZoneDataFromLayer}
                        />
                    </FeatureGroup>
                    {zones.map((cluster, index) => {
                        return (
                            <React.Fragment key={index}>
                                <Polygon
                                    positions={cluster.GEOMETRY.coordinates[0].map(([lng, lat]) => [lat, lng])}

                                />
                            </React.Fragment>
                        );
                    })}

                </MapContainer>
            </div>
        </div>
    );
};

export default Zones;

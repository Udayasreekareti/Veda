import React, { useCallback, useEffect, useRef, useState } from 'react';
import { MapContainer, TileLayer, FeatureGroup, Polygon, useMap, } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import 'leaflet-draw/dist/leaflet.draw.css';
import 'leaflet-draw';
import * as turf from '@turf/turf';
import { PencilIcon, TrashIcon } from '@heroicons/react/20/solid';
import Button from '../common/button';
import Input from '../common/input';
import ComboBox from '../common/combobox';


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
                        setNewClusterData(prev => ({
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


const token = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJlbXBsb3llZUlkIjoiNjc3Y2JlZWQ5MWEwMGU2ZGI0Y2NjZGE0IiwiaWF0IjoxNzQ5NzIwMzU3fQ.2q5_QyanDTK6blnTInlaYswDenMGWwbAP-Fqg47Aq4E"
const AddClusters = () => {
    const [clusters, setClusters] = useState([]);
    const [partitions, setPartitionData] = useState([]);
    const [newClusterData, setNewClusterData] = useState({
        name: "",
        city: "",
        area: "",
        state: ""
    });
    const [editingIndex, setEditingIndex] = useState(null);
    const [drawingForPartitionIndex, setDrawingForPartitionIndex] = useState(null);
    const [newPartitionData, setNewPartitionData] = useState({
        name: '',
        city: '',
        area: '',
        layer: null,
    });
    const [editingPartitionIndex, setEditingPartitionIndex] = useState(null);
    const [alert, setAlert] = useState({ show: false, type: '', message: '' });
    const [editData, setEditData] = useState({})
    const partitionSubmitRef = useRef(false);

    const nameInputRef = useRef(null);
    const mapRef = useRef();
    const drawnItemsRef = useRef(new L.FeatureGroup());


    const handleCreate = (layer) => {
        const rawLatLngs = layer.getLatLngs()[0]; // [LatLng]

        // Convert to [lng, lat] and close the ring
        const latlngs = rawLatLngs.map(p => [p.lng, p.lat]);
        const closedLatLngs = [...latlngs, latlngs[0]];

        // ✅ Ensure at least 4 coordinates (closed ring)
        if (closedLatLngs.length < 4) {
            setAlert({
                show: true,
                type: 'warning',
                message: "Polygon must have at least 4 coordinates (first and last must be the same).",
            });
            drawnItemsRef.current.removeLayer(layer);
            return;
        }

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

        // ✅ CASE 1: Creating a Partition inside a Cluster
        if (drawingForPartitionIndex !== null) {
            const targetCluster = clusters[drawingForPartitionIndex];
            const targetLatlngs = targetCluster.GEOMETRY.coordinates[0]; // [ [lng, lat], ... ]
            const closedTarget = [...targetLatlngs, targetLatlngs[0]];
            const targetPolygon = turf.polygon([closedTarget]);

            // ✅ Check if partition is fully inside the cluster
            if (!turf.booleanWithin(newPolygon, targetPolygon)) {
                setAlert({
                    show: true,
                    type: 'warning',
                    message: "Partition must be completely inside the selected cluster.",
                });
                drawnItemsRef.current.removeLayer(layer);
                return;
            }

            // ✅ Check for intersection with other clusters (optional)
            for (let i = 0; i < clusters.length; i++) {
                if (i === drawingForPartitionIndex) continue;

                const other = clusters[i];
                const otherLatlngs = other.GEOMETRY.coordinates[0];
                const closedOther = [...otherLatlngs, otherLatlngs[0]];
                const otherPolygon = turf.polygon([closedOther]);

                if (turf.booleanIntersects(newPolygon, otherPolygon)) {
                    setAlert({
                        show: true,
                        type: 'warning',
                        message: "Partition intersects another cluster.",
                    });
                    drawnItemsRef.current.removeLayer(layer);
                    return;
                }
            }

            // ✅ Check overlap with other partitions in same cluster
            const existingPartitions = partitions?.filter(
                part => part.FROM_CLUSTER === targetCluster._id
            ) || [];

            for (const part of existingPartitions) {
                const coords = part.GEOMETRY?.coordinates?.[0];
                if (!coords || coords.length < 3) continue;

                const partPolygon = turf.polygon([
                    coords.map(([lat, lng]) => [lng, lat])
                ]);

                if (
                    turf.booleanIntersects(newPolygon, partPolygon) ||
                    turf.booleanContains(newPolygon, partPolygon) ||
                    turf.booleanContains(partPolygon, newPolygon)
                ) {
                    setAlert({
                        show: true,
                        type: 'warning',
                        message: "This partition overlaps with another partition in the same cluster.",
                    });
                    drawnItemsRef.current.removeLayer(layer);
                    return;
                }
            }

            // ✅ Valid partition
            const formattedLatlngs = rawLatLngs.map(p => [p.lat, p.lng]);
            setNewPartitionData({
                name: '',
                city: '',
                area: area.toFixed(2),
                layer,
                latlngs: formattedLatlngs,
            });

            setTimeout(() => {
                const input = document.querySelector("#partitionNameInput");
                if (input) input.focus();
            }, 0);

            return;
        }

        // ✅ CASE 2: Creating a Main Cluster
        for (const existing of clusters) {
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
        setNewClusterData({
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

    const latlngs = newClusterData.rawLatLngs?.map(p => [+p.lng, +p.lat]) || [];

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
        "CLUSTER_NAME": newClusterData.name,
        "CLUSTER_TYPE": "Polygon",
        "AREA": newClusterData.area,
        "GEOMETRY": {
            "coordinates": [latlngs],
            "type": "Polygon"
        },
        "STATE": newClusterData.state?.name,
        "CITY": newClusterData.city
    }
    if (editingIndex) {
        payload.ID = editData._id
    }
    const partlatlngs = Array.isArray(newPartitionData?.latlngs)
        ? newPartitionData.latlngs.every(item => typeof item === 'object' && 'lat' in item && 'lng' in item)
            ? newPartitionData.latlngs.map(item => [+item.lat, +item.lng])
            : newPartitionData.latlngs
        : [];

    if (partlatlngs.length > 0) {
        const first = partlatlngs[0];
        const last = partlatlngs[partlatlngs.length - 1];

        // Check if first and last are different, then close the polygon
        if (first[0] !== last[0] || first[1] !== last[1]) {
            partlatlngs.push(first);
        }
    }

    const onSave = async (id) => {
        try {
            fetch(`https://dev.balert.in/api/adminUser/cluster`, {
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
                        onGetAllCluster()
                        setAlert({ show: true, type: 'success', message: id ? "Cluster Deleted Successfully" : "Cluster Created Successfully" });
                    } else {
                        setAlert({ show: true, type: 'error', message: "Something Went Wrong" });
                    }
                })
                .catch((err) => { console.log(err); });
        } catch (err) { console.log(err); }

    };
    const part_payload = {
        "TYPE": editingPartitionIndex ? "u" : "i",
        "PARTITION_NAME": newPartitionData.name,
        "STATE": newPartitionData?.state?.name,
        "CITY": newPartitionData.city,
        "PARTITION_TYPE": "Polygon",
        "AREA": newPartitionData.area,
        "GEOMETRY": {
            "coordinates": [partlatlngs],
            "type": "Polygon"
        },
        "CLUSTER_ID": editData?._id || "682441ba79c844f900189c83"
    }
    if (editingPartitionIndex) {
        part_payload.ID = editingPartitionIndex
    }

    const onPartSave = async (id) => {
        try {
            fetch(`https://dev.balert.in/api/adminUser/partition`, {
                method: "POST",
                headers: {
                    Accept: "application/json",
                    "Content-Type": "application/json",
                    Authorization: `${token}`,
                },
                body: JSON.stringify(id ? { "TYPE": "d", "ID": id } : part_payload)
            })
                .then((res) => {
                    if (res.ok) {
                        onGetAllPartitions()
                        setAlert({ show: true, type: 'success', message: id ? "Partitions Deleted Successfully" : "Partitions Created Successfully" });
                    } else {
                        setAlert({ show: true, type: 'error', message: "Something Went Wrong" });
                    }

                })
                .catch((err) => {
                    console.log(err);
                });
        } catch (err) {
            console.log(err);
        }
    };


    const handlePartitionSubmit = (e) => {
        e.preventDefault();
        partitionSubmitRef.current = false;

        if (!newPartitionData || !newPartitionData.layer) return;

        const { name, city, layer } = newPartitionData;
        if (!name || !city || !layer) return;

        const id = Date.now();
        layer.options.partitionId = id;

        // ✅ Add updated layer to drawnItemsRef (if not already)
        if (!drawnItemsRef.current.hasLayer(layer)) {
            drawnItemsRef.current.addLayer(layer);
        }

        // ✅ Disable editing
        layer.editing?.disable?.(); // If using Leaflet.Editable
        layer.dragging?.disable?.(); // Just in case it's draggable
        layer.off(); // Optional: Remove any attached events
        layer.setStyle({ color: '#3388ff' }); // Optional: visually indicate disabled

        // ✅ Remove from editable feature group (optional but stronger)
        drawnItemsRef.current.removeLayer(layer);

        // ✅ Add back as a plain layer (non-editable)
        drawnItemsRef.current.addLayer(layer);

        // ✅ Reset state
        setNewPartitionData({ name: '', city: '', area: '', layer: null, latlngs: [] });
        setDrawingForPartitionIndex(null);
        setEditingPartitionIndex(null);

        // ✅ Callback
        onPartSave();
    };



    const handleFormSubmit = (e) => {
        e.preventDefault();

        // const form = e.target;
        // const name = form?.name?.value;
        // const city = form?.city?.value;
        const { layer } = newClusterData;
        // if (!layer || !name || !city) return;

        // Extract updated coordinates and calculate area
        const rawLatLngs = layer.getLatLngs()[0];
        const latlngs = rawLatLngs.map((p) => [p.lng, p.lat]);
        const closedLatLngs = [...latlngs, latlngs[0]];
        const newPolygon = turf.polygon([closedLatLngs]);

        const area = (turf.area(newPolygon) / 1e6).toFixed(2);
        const formattedLatlngs = rawLatLngs.map((p) => ({ lat: p.lat, lng: p.lng }));
        if (editingIndex !== null) {
            // 1. Remove old layer from map
            const oldLayer = clusters[editingIndex]?.layer;
            if (oldLayer && drawnItemsRef.current.hasLayer(oldLayer)) {
                drawnItemsRef.current.removeLayer(oldLayer);
            }

            // 2. Add new edited layer to map
            drawnItemsRef.current.addLayer(layer);
            layer.editing?.disable();

            // 3. Replace cluster in state
            const updatedClusters = [...clusters];
            updatedClusters[editingIndex] = {
                ...updatedClusters[editingIndex],
                name,
                city,
                area,
                latlngs: formattedLatlngs,
                layer,
            };

            //  setClusters(updatedClusters);
            setEditingIndex(null);
        } else {
            // Creating new cluster
            const id = Date.now();
            layer.options.clusterId = id;
            drawnItemsRef.current.addLayer(layer);

        }
        onSave()
        setNewClusterData({ name: "", city: "", area: "", layer: null, state: "" });
    };


    const onGetAllCluster = async (e) => {
        try {
            fetch(`https://dev.balert.in/api/adminUser/cluster`, {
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
                            setClusters(item?.data);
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

    const onGetAllPartitions = async (e) => {
        try {
            fetch(`https://dev.balert.in/api/adminUser/partition`, {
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
                            setPartitionData(item?.data);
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
        onGetAllCluster();
        onGetAllPartitions()
    }, [])


    const handleEdit = (index) => {
        const clusterToEdit = clusters[index];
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
            updateClusterDataFromLayer("cluster", polygonLayer);
        });

        drawnItemsRef.current.addLayer(polygonLayer);


        setNewClusterData({
            name: clusterToEdit.CLUSTER_NAME,
            city: clusterToEdit.CITY,
            area: clusterToEdit.AREA,
            state: clusterToEdit.STATE,
            layer: polygonLayer,
            rawLatLngs: latlngs,
        });

        setEditingIndex(index);
        setTimeout(() => {
            if (nameInputRef.current) nameInputRef.current.focus();
        }, 100);
    };



    // const handleDelete = (id) => {
    //   onSave(id)
    //   onGetAllCluster()
    // }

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
        onGetAllCluster();
    };




    const drawStartRef = useRef(null);

    const handleDrawClick = () => {
        if (drawStartRef.current) drawStartRef.current();
    };

    const handlePartitionDrawClick = (clusterIndex) => {
        const partClusters = clusters[clusterIndex] || {}
        setEditData(partClusters)
        setDrawingForPartitionIndex(clusterIndex); // Drawing a partition
        if (drawStartRef.current) drawStartRef.current();
    };



    const handlePartitionEdit = (id) => {
        partitionSubmitRef.current = false;

        const partitionIndex = partitions.findIndex(p => p._id === id);
        if (partitionIndex === -1) return;

        const partition = partitions[partitionIndex];
        const coordinates = partition?.GEOMETRY?.coordinates?.[0];
        if (!coordinates?.length) return;

        const latlngs = coordinates.map(coord => ({ lat: coord[0], lng: coord[1] }));

        let layer = partition.layer;

        if (!layer) {
            // Create new polygon layer
            layer = L.polygon(latlngs, {
                color: 'yellow',
                weight: 2,
                opacity: 0.9,
                fillOpacity: 0.2,
            });

            // Attach metadata for tracking
            layer.options.partitionId = id;
            layer.options.clusterId = partition.FROM_CLUSTER;

            // Save layer reference back to partitions state
            const updatedPartitions = [...partitions];
            updatedPartitions[partitionIndex] = { ...partition, layer };
            setPartitionData(updatedPartitions);
        }

        const drawnItems = drawnItemsRef.current;

        // Ensure only this layer is editable
        drawnItems.eachLayer(l => {
            if (l !== layer) drawnItems.removeLayer(l);
        });

        if (!drawnItems.hasLayer(layer)) {
            drawnItems.addLayer(layer);
        }

        // Set visual style
        layer.setStyle({
            color: 'yellow',
            weight: 2,
            fillOpacity: 0.3,
        });

        layer.bringToFront();

        // Calculate area
        const originalCoords = latlngs.map(p => [p.lng, p.lat]);
        const closedCoords = [...originalCoords, originalCoords[0]];

        try {
            const polygon = turf.polygon([closedCoords]);
            const area = (turf.area(polygon) / 1e6).toFixed(2); // km²
            setNewPartitionData({
                name: partition.PARTITION_NAME,
                city: partition.CITY,
                state: partition.STATE,
                area,
                latlngs,
                layer,
            });

            setDrawingForPartitionIndex(id);
            setEditingPartitionIndex(id);
        } catch (err) {
            console.error("Invalid polygon geometry:", err);
        }

        // Start editing mode
        layer.editing?.enable?.(); // Safe check if `editing` is available

        // Bind edit handler to update data
        layer.off('edit');
        layer.on('edit', () => {
            updateClusterDataFromLayer("partition", layer);
        });

    };




    const handlePartitionDelete = (id) => {
        const drawnItems = drawnItemsRef.current;

        if (drawnItems) {
            drawnItems.eachLayer(layer => {
                console.log("layer.options?.partitionId", layer.options)
                if (layer.options?.partitionId) {
                    drawnItems.removeLayer(layer); // ✅ Only removes matching partition
                }
            });
        }

        onPartSave(id); // 🔁 Call backend to persist deletion
    };


    const updateClusterDataFromLayer = useCallback((type, layer) => {
        const rawLatLngs = layer.getLatLngs()[0];
        const latlngs = rawLatLngs.map(p => [p.lng, p.lat]);
        const closedLatLngs = [...latlngs, latlngs[0]];
        const polygon = turf.polygon([closedLatLngs]);
        const area = turf.area(polygon) / 1e6;
        if (type === "cluster") {
            setNewClusterData(prev => ({
                ...prev,
                layer,
                rawLatLngs,
                area: area.toFixed(2),
            }));
        } else {
            setNewPartitionData({
                area: area.toFixed(2),
                latlngs: rawLatLngs.map(p => ({ lat: p.lat, lng: p.lng })),
                layer,
            });
        }
    }, []);

    return (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 px-4 sm:px-6 lg:px-16 py-6 mt-20">
            {/* Cluster Form & List */}
            <div className="space-y-6">
                <div className="bg-white p-6 rounded-xl shadow-xl space-y-6 w-full">
                    <div className="flex items-center justify-between border-b pb-3">
                        <h2 className="text-2xl font-bold text-gray-800">Add Cluster</h2>
                        <button
                            className="bg-green-600 text-white px-5 py-2 rounded-lg hover:bg-green-700 transition"
                            onClick={handleDrawClick}
                        >
                            + Create Cluster
                        </button>
                    </div>

                    <form
                        onSubmit={handleFormSubmit}
                        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
                    >
                        <Input title="Cluster Name" type="text" placeholder="Enter Cluster Name" value={newClusterData.name} onChange={(e) => setNewClusterData(prev => ({ ...prev, name: e.target.value }))} required ref={nameInputRef} />
                        <Input title="City Name" type="text" placeholder="Enter City Name" value={newClusterData.city} onChange={(e) => setNewClusterData(prev => ({ ...prev, city: e.target.value }))} required />
                        <ComboBox title="State" placeholder="Select State" data={states || []} value={newClusterData.state} onChange={(e) => setNewClusterData(prev => ({ ...prev, state: e }))} />
                        <Input title="Area (sq. km)" type="text" value={newClusterData?.area} disabled required />

                        <div className="col-span-full flex justify-end gap-3 mt-2">
                            <Button type="button" onClick={() => {
                                if (newClusterData.layer && drawnItemsRef.current) {
                                    drawnItemsRef.current.removeLayer(newClusterData.layer);
                                }
                                setNewClusterData({ name: "", city: "", area: "", state: "", layer: null });
                            }} title="cancel" />
                            <Button type="submit" btnType="save" title="Save" />
                        </div>
                    </form>
                </div>

                {drawingForPartitionIndex !== null && newPartitionData.layer && (
                    <div className="bg-white p-6 rounded-xl shadow space-y-4">
                        <h3 className="text-xl font-bold text-blue-600">Add Partition to: {clusters[drawingForPartitionIndex]?.name}</h3>
                        <form
                            onSubmit={handlePartitionSubmit}
                            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
                        >
                            <Input title="Partition Name" type="text" placeholder="Enter Partition Name" value={newPartitionData.name} onChange={(e) => setNewPartitionData(prev => ({ ...prev, name: e.target.value }))} required />
                            <Input title="City" type="text" placeholder="Enter City" value={newPartitionData.city} onChange={(e) => setNewPartitionData(prev => ({ ...prev, city: e.target.value }))} required />
                            <ComboBox title="State" placeholder="Select State" data={states || []} value={newPartitionData.state} onChange={(e) => setNewPartitionData(prev => ({ ...prev, state: e }))} />
                            <Input title="Area (sq. km)" type="text" value={newPartitionData.area} disabled required />

                            <div className="col-span-full flex justify-end gap-3 mt-2">
                                <Button type="button" onClick={() => {
                                    if (newPartitionData.layer) {
                                        drawnItemsRef.current.removeLayer(newPartitionData.layer);
                                    }
                                    setNewPartitionData({ name: '', city: '', area: '', layer: null, latlngs: [] });
                                    setDrawingForPartitionIndex(null);
                                }} title="cancel" />
                                <Button type="submit" btnType="save" title="Save Partition" />
                            </div>
                        </form>
                    </div>
                )}

                <div className="mt-6 space-y-4">
                    <h2 className="text-2xl font-bold">Clusters</h2>
                    {(clusters?.length === 0) ? (
                        <p className="text-gray-500 italic">No Cluster Drawn Yet</p>
                    ) : clusters.map((cluster, index) => {
                        const clusterPartitions = partitions?.filter(part => part.FROM_CLUSTER === cluster._id);
                        return (
                            <div key={index} className="bg-white rounded-lg shadow-md p-5 space-y-4 border border-gray-200">
                                <div className="flex justify-between items-center">
                                    <div className="space-y-1">
                                        <h3 className="text-xl font-semibold text-gray-800">{index + 1}. <span className="text-blue-700 italic">{cluster.CLUSTER_NAME}</span></h3>
                                        <p className="text-sm text-gray-600">City: <strong>{cluster.CITY}</strong></p>
                                        <p className="text-sm text-gray-600">State: <strong>{cluster.STATE}</strong></p>
                                        <p className="text-sm text-gray-600">Area: <strong>{cluster.AREA} km²</strong></p>
                                    </div>
                                    <div className="flex gap-3">
                                        <PencilIcon onClick={() => handleEdit(index)} className="h-5 w-5 fill-yellow-500 hover:fill-yellow-700 cursor-pointer" />
                                        <TrashIcon onClick={() => handleDelete(cluster._id)} className="h-5 w-5 fill-red-500 hover:fill-red-700 cursor-pointer" />
                                    </div>
                                </div>

                                <div>
                                    <h4 className="text-sm font-semibold text-gray-700 mb-2">Partitions</h4>
                                    {clusterPartitions?.length > 0 ? (
                                        <table className="w-full text-sm border">
                                            <thead className="bg-gray-50 text-gray-600">
                                                <tr>
                                                    <th className="p-2 text-left">Name</th>
                                                    <th className="p-2 text-left">City</th>
                                                    <th className="p-2 text-left">State</th>
                                                    <th className="p-2 text-left">Area (km²)</th>
                                                    <th className="p-2 text-left">Actions</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {clusterPartitions.map((part, pIndex) => (
                                                    <tr key={pIndex} className="border-t hover:bg-gray-50">
                                                        <td className="p-2">{part.PARTITION_NAME}</td>
                                                        <td className="p-2">{part.CITY}</td>
                                                        <td className="p-2">{part.STATE}</td>
                                                        <td className="p-2">{part.AREA}</td>
                                                        <td className="p-2 flex gap-2">
                                                            <PencilIcon onClick={() => handlePartitionEdit(part._id)} className="h-4 fill-yellow-500 hover:fill-yellow-700 cursor-pointer" />
                                                            <TrashIcon onClick={() => handlePartitionDelete(part._id)} className="h-4 fill-red-500 hover:fill-red-700 cursor-pointer" />
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    ) : (
                                        <p className="text-xs italic text-gray-400">No partitions added yet.</p>
                                    )}
                                </div>

                                <button
                                    onClick={() => handlePartitionDrawClick(index)}
                                    className="text-sm text-green-600 hover:underline mt-2"
                                >
                                    + Add Partition
                                </button>
                            </div>
                        );
                    })}
                </div>
            </div>

            {/* Map Section */}
            <div className="w-full h-[500px]">
                <div className="bg-white rounded-lg shadow-lg p-4 h-full flex flex-col">
                    <h2 className="text-lg font-bold text-gray-800 mb-4">Cluster Map View</h2>
                    <div className="flex-1 rounded overflow-hidden border border-gray-200">
                        <MapContainer
                            center={[17.3871, 78.49167]}
                            zoom={7}
                            style={{ height: '100%', width: '100%' }}
                            whenCreated={(mapInstance) => { mapRef.current = mapInstance; }}
                            className="rounded"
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
                                    onEdit={updateClusterDataFromLayer}
                                />
                            </FeatureGroup>

                            {clusters?.map((cluster, index) => {
                                const clusterPartitions = partitions?.filter(partition => partition.FROM_CLUSTER === cluster._id);
                                return (
                                    <React.Fragment key={index}>
                                        {cluster?.GEOMETRY?.coordinates?.[0] && (
                                            <Polygon
                                                positions={cluster.GEOMETRY.coordinates[0].map(([lng, lat]) => [lat, lng])}
                                                pathOptions={{
                                                    color: drawingForPartitionIndex === index ? '#3B82F6' : '#EF4444',
                                                    fillOpacity: drawingForPartitionIndex === index ? 0.3 : 0.1,
                                                    weight: drawingForPartitionIndex === index ? 2.5 : 1,
                                                }}
                                            />
                                        )}

                                        {clusterPartitions?.map((partition) => (
                                            <Polygon
                                                key={`${cluster._id}-${partition._id}`}
                                                positions={partition.GEOMETRY.coordinates[0].map(([lng, lat]) => [lat, lng])}
                                                pathOptions={{ color: '#10B981', fillOpacity: 0.2, weight: 1 }}
                                            />
                                        ))}
                                    </React.Fragment>
                                );
                            })}
                        </MapContainer>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AddClusters;

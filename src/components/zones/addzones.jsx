import React, { useCallback, useContext, useEffect, useRef } from 'react';
import { MapContainer, TileLayer, FeatureGroup, Polygon, useMap, } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import 'leaflet-draw/dist/leaflet.draw.css';
import 'leaflet-draw';
import * as turf from '@turf/turf';
import Input from '../common/input';
import ComboBox from '../common/combobox';
import Button from '../common/button';
import RootContext from '../config/rootcontext';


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
const AddZones = (props) => {
    const { editData, cancel, zones, editingIndex, changeMode, setZonesPayload, zonesPayload, nameInputRef, drawnItemsRef } = props;
    const polygonCoords = editData?.GEOMETRY?.coordinates?.[0]?.map(([lng, lat]) => [lat, lng]) || [];
    const { rootContext, setRootContext } = useContext(RootContext);

    const handleCreate = (layer) => {
        const rawLatLngs = layer.getLatLngs()[0];
        const latlngs = rawLatLngs.map(p => [p.lng, p.lat]);
        const closedLatLngs = [...latlngs, latlngs[0]];
        let newPolygon;
        try {
            newPolygon = turf.polygon([closedLatLngs]);
        } catch (err) {
            // setAlert({
            //     show: true,
            //     type: 'error',
            //     message: "Invalid polygon: " + err.message,
            // });
            setRootContext((prevContext) => ({
                ...prevContext,
                toast: {
                    show: true,
                    dismiss: true,
                    type: "error",
                    title: "Failed",
                    message: "Invalid polygon: " + err.message,
                },
            }));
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
                // setAlert({
                //     show: true,
                //     type: 'warning',
                //     message: 'This cluster overlaps with an existing cluster.',
                // });
                setRootContext((prevContext) => ({
                    ...prevContext,
                    toast: {
                        show: true,
                        dismiss: true,
                        type: "warning",
                        title: "Failed",
                        message: 'This cluster overlaps with an existing cluster.',
                    },
                }));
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
                        // setAlert({ show: true, type: 'success', message: id ? "Zone Deleted Successfully" : "Zone Created Successfully" });

                        setRootContext((prevContext) => ({
                            ...prevContext,
                            toast: {
                                show: true,
                                dismiss: true,
                                type: "success",
                                title: "Sucess",
                                message: id ? "Zone Deleted Successfully" : "Zone Created Successfully",
                            },
                        }));
                    } else {
                        // setAlert({ show: true, type: 'error', message: "Something Went Wrong" });
                        setRootContext((prevContext) => ({
                            ...prevContext,
                            toast: {
                                show: true,
                                dismiss: true,
                                type: "error",
                                title: "Failed",
                                message: "Something Went Wrong",
                            },
                        }));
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
            // setEditingIndex(null);
        } else {
            // Creating new cluster
            const id = Date.now();
            layer.options.clusterId = id;
            drawnItemsRef.current.addLayer(layer);

        }
        onSave()
        setZonesPayload({ name: "", city: "", area: "", layer: null, state: "" });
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
        <div className='p-5 ml-16 mt-16'>
            <div>
                <div className="">
                    <div className="flex items-center justify-between mb-4">
                        <h2 className="text-2xl font-semibold text-gray-800">
                            {changeMode === "update" ? "Edit Zone" : "Add Zone"}
                        </h2>
                        {changeMode !== "update" && (
                            <button
                                className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition text-sm font-medium"
                                onClick={handleDrawClick}
                            >
                                + Create Zone
                            </button>
                        )}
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
                        <Input
                            title={"City Name"}
                            type={"text"}
                            placeholder={"Enter City Name"}
                            value={zonesPayload.city}
                            onChange={(e) => setZonesPayload((prev) => ({ ...prev, city: e.target.value }))}
                            required={true}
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
                    </form>
                </div>
                <div className="flex justify-end gap-3 mt-5">
                    <Button onClick={() => {
                        if (zonesPayload.layer && drawnItemsRef.current) {
                            drawnItemsRef.current.removeLayer(zonesPayload.layer);
                        }
                        setZonesPayload({ name: "", city: "", area: "", layer: null });
                        cancel()
                    }} type={"button"} btnType={"cancel"} title={"Cancel"} />
                    <Button type={"submit"} btnType={"save"} title={"Save"} />
                </div>
            </div>

            <div className='w-full mt-5'>
                <MapContainer
                    center={polygonCoords[0] || [17.385, 78.4867]}
                    zoom={changeMode === "update" ? 15 : 12}
                    style={{ height: '400px', width: '100%' }}
                    whenCreated={(map) => (mapRef.current = map)}
                    dragging={false}
                    doubleClickZoom={false}
                    zoomControl={false}
                    attributionControl={false}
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

export default AddZones;

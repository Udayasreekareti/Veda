"use client";
import { useState, useRef, useEffect } from "react";
import { clusters, partitions } from "../components/config/data";
import { PencilIcon, TrashIcon } from "@heroicons/react/20/solid";
import Button from "../components/common/button";
import AddClusters from "../components/clusters/addcluster";
import MasterHeader from "../components/common/masterheader";
import ClusterList from "../components/clusters/clusrerlist";

export default function Cluster() {
    const [screen, setScreen] = useState("cluster");
    const [searchText, setSearchText] = useState("");
    const [debouncedText, setDebouncedText] = useState("");
    const [changeMode, setChangeMode] = useState("create");
    const [editData, setEditData] = useState({});
    console.log("editData", editData)
    const inputRef = useRef();
    const drawnItemsRef = useRef(new L.FeatureGroup());
    const SelectMode = (type) => {
        setChangeMode(type);
    };

    const addForm = () => {
        setScreen("addCluster");
        SelectMode("create");
    };

    const editForm = (item, mode) => {
        setScreen("addCluster");
        setEditData(item);
        setChangeMode(mode);
    };

    const cancel = () => {
        setScreen("cluster");
        setChangeMode("create");
    };

    const searchData = (items, query) => {
        return items.filter((itm) =>
            itm?.CLUSTER_NAME?.toLowerCase().includes(query.toLowerCase())
        );
    };

    const highlightMatch = (text, query) => {
        if (!query) return text;
        const parts = text.split(new RegExp(`(${query})`, "gi"));
        return parts.map((part, index) =>
            part.toLowerCase() === query.toLowerCase() ? (
                <span key={index} className="bg-yellow-200 font-semibold">
                    {part}
                </span>
            ) : (
                part
            )
        );
    };

    // debounce effect
    useEffect(() => {
        const delayDebounce = setTimeout(() => {
            setDebouncedText(searchText);
        }, 300);
        return () => clearTimeout(delayDebounce);
    }, [searchText]);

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
    };


    const filteredData =
        debouncedText === "" ? clusters : searchData(clusters, debouncedText);

    return (
        <div className="h-full mt-20 ml-16">
            {screen === "cluster" ? (
                <div className="relative px-4">
                    <div className="flex flex-col gap-4 md:flex-row md:justify-between">
                        <MasterHeader
                            title={"Cluster"}
                            inputRef={inputRef}
                            searchText={searchText}
                            setSearchText={setSearchText}
                        />
                        <div>
                            <Button
                                type={"button"}
                                btnType={"save"}
                                title={"Add Cluster"}
                                onClick={addForm}
                            />
                        </div>
                    </div>
                    <ClusterList
                        clusters={clusters}
                        partitions={partitions}
                        editForm={editForm}
                        handleDelete={() => { }}
                        highlightMatch={highlightMatch}
                        debouncedText={debouncedText}
                    />
                    <div className="mt-6 space-y-4">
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
            ) : screen === "addCluster" ? (
                <AddClusters
                    editData={changeMode === "create" ? "" : editData}
                    cancel={cancel}
                    changeMode={changeMode}
                    drawnItemsRef={drawnItemsRef}
                />
            ) : null}
        </div>
    );
}

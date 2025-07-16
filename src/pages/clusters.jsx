// import { useState, useRef, useEffect } from "react";
// import Button from "../components/common/button";
// import AddClusters from "../components/clusters/addcluster";
// import MasterHeader from "../components/common/masterheader";
// import ClusterList from "../components/clusters/clusrerlist";
// import ClusterDetailsTab from "../components/clusters/clusterdetailstab";
// import NewPagination from "../components/common/pagination";
// import AddPartitions from "../components/clusters/addpartitions";
// const token = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJlbXBsb3llZUlkIjoiNjc3Y2JlZWQ5MWEwMGU2ZGI0Y2NjZGE0IiwiaWF0IjoxNzQ5NzIwMzU3fQ.2q5_QyanDTK6blnTInlaYswDenMGWwbAP-Fqg47Aq4E"

// export default function Cluster() {
//     const [screen, setScreen] = useState("cluster");
//     const [searchText, setSearchText] = useState("");
//     const [debouncedText, setDebouncedText] = useState("");
//     const [changeMode, setChangeMode] = useState("create");
//     const [editData, setEditData] = useState({});
//     const [clusterdetails, setClusterDetails] = useState("")
//     const [pageIndex, setPageIndex] = useState(1);
//     const [newClusterData, setNewClusterData] = useState({
//         name: "",
//         city: "",
//         area: "",
//         state: ""
//     });
//     const [newPartitionData, setNewPartitionData] = useState({
//         name: '',
//         city: '',
//         area: '',
//         layer: null,
//     });
//     const pageLimit = 10;
//     const inputRef = useRef();
//     const [clusters, setClusters] = useState([]);
//     const [partitions, setPartitionData] = useState([]);
//     const drawnItemsRef = useRef(new L.FeatureGroup());
//     const drawStartRef = useRef(null);
//     const [editingIndex, setEditingIndex] = useState(null);
//     const [drawingForPartitionIndex, setDrawingForPartitionIndex] = useState(null);

//     const [editingPartitionIndex, setEditingPartitionIndex] = useState(null);
//     const [alert, setAlert] = useState({ show: false, type: '', message: '' });
//     // const [editData, setEditData] = useState({})
//     const partitionSubmitRef = useRef(false);
//     const SelectMode = (type) => {
//         setChangeMode(type);
//     };
//     const handlePartitionDrawClick = (clusterIndex) => {
//         const partClusters = clusters[clusterIndex] || {}
//         // setEditData(partClusters)
//         setDrawingForPartitionIndex(clusterIndex); // Drawing a partition
//         if (drawStartRef.current) drawStartRef.current();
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

//     const addForm = () => {
//         setScreen("addCluster");
//         SelectMode("create");
//     };

//     const addPartForm = () => {
//         setScreen("addPartitions");
//         SelectMode("create");
//     };

//     const editForm = (index, mode) => {
//         setScreen("addCluster");
//         handleEdit(index)
//         setChangeMode(mode);
//     };

//     const showDetails = (item) => {
//         setClusterDetails(item);
//         setScreen("details");
//     };


//     const cancel = () => {
//         setScreen("cluster");
//         setChangeMode("create");
//     };

//     const searchData = (items, query) => {
//         return items.filter((itm) =>
//             itm?.CLUSTER_NAME?.toLowerCase().includes(query.toLowerCase())
//         );
//     };

//     const highlightMatch = (text, query) => {
//         if (!query) return text;
//         const parts = text.split(new RegExp(`(${query})`, "gi"));
//         return parts.map((part, index) =>
//             part.toLowerCase() === query.toLowerCase() ? (
//                 <span key={index} className="bg-yellow-200 font-semibold px-1 py-0.5">
//                     {part}
//                 </span>
//             ) : (
//                 part
//             )
//         );
//     };

//     // debounce effect
//     useEffect(() => {
//         const delayDebounce = setTimeout(() => {
//             setDebouncedText(searchText);
//         }, 300);
//         return () => clearTimeout(delayDebounce);
//     }, [searchText]);

//     const handleEdit = (index) => {
//         const clusterToEdit = clusters[index];
//         setEditData(clusterToEdit)
//         const { GEOMETRY } = clusterToEdit;
//         const coordinates = GEOMETRY?.coordinates?.[0];

//         if (!coordinates) return;

//         const latlngs = coordinates.map(coord => ({ lat: coord[1], lng: coord[0] }));

//         const polygonLayer = L.polygon(latlngs, {
//             color: 'orange',
//             weight: 2,
//         });

//         // Remove existing layer with same ID if any
//         drawnItemsRef.current.eachLayer(layer => {
//             if (layer.options.clusterId === clusterToEdit._id) {
//                 drawnItemsRef.current.removeLayer(layer);
//             }
//         });

//         // Add new layer with reference ID for tracking

//         polygonLayer.options.clusterId = clusterToEdit._id;
//         polygonLayer.editing.enable();

//         // 🆕 Add edit event listener to update area after editing
//         polygonLayer.on('edit', () => {
//             updateClusterDataFromLayer("cluster", polygonLayer);
//         });

//         drawnItemsRef.current.addLayer(polygonLayer);
//         setNewClusterData({
//             name: clusterToEdit.CLUSTER_NAME,
//             city: clusterToEdit.CITY,
//             area: clusterToEdit.AREA,
//             state: clusterToEdit.STATE,
//             layer: polygonLayer,
//             rawLatLngs: latlngs,
//         });

//         setEditingIndex(index);
//     };
//     const filteredData =
//         debouncedText === "" ? clusters : searchData(clusters, debouncedText);
//     const indexOfLastData = pageIndex * pageLimit;
//     const indexOfFirstData = indexOfLastData - pageLimit;
//     const currentData = filteredData?.slice(indexOfFirstData, indexOfLastData);

//     const paginationClick = (page_number) => {
//         setPageIndex(page_number);
//     };

//     // const handlePartitionDelete = (id) => {
//     //     const drawnItems = drawnItemsRef.current;

//     //     if (drawnItems) {
//     //         drawnItems.eachLayer(layer => {
//     //             console.log("layer.options?.partitionId", layer.options)
//     //             if (layer.options?.partitionId) {
//     //                 drawnItems.removeLayer(layer); // ✅ Only removes matching partition
//     //             }
//     //         });
//     //     }

//     //     // onPartSave(id); // 🔁 Call backend to persist deletion
//     // };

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

//     return (
//         <div className="h-full mt-20 ml-6 sm:ml-16">
//             {screen === "cluster" ? (
//                 <div className="relative px-4">
//                     <div className="flex flex-col gap-4 md:flex-row md:justify-between">
//                         <MasterHeader
//                             title={"Cluster"}
//                             inputRef={inputRef}
//                             searchText={searchText}
//                             setSearchText={setSearchText}
//                         />
//                         <div>
//                             <Button
//                                 type={"button"}
//                                 btnType={"save"}
//                                 title={"Add Cluster"}
//                                 onClick={addForm}
//                             />
//                         </div>
//                     </div>
//                     <>
//                         <ClusterList
//                             clusters={currentData}
//                             partitions={partitions}
//                             editForm={editForm}
//                             handleDelete={() => { }}
//                             highlightMatch={highlightMatch}
//                             debouncedText={debouncedText}
//                             showDetails={showDetails}
//                             addPartForm={addPartForm}
//                         />
//                         <NewPagination
//                             containerstyle={"w-full fixed bottom-0"}
//                             totalRecords={filteredData?.length}
//                             recordsPerPage={pageLimit}
//                             currentPage={pageIndex}
//                             paginationClick={paginationClick}
//                         />
//                     </>

//                 </div>
//             ) : screen === "addCluster" ? (
//                 <AddClusters
//                     editData={changeMode === "create" ? "" : editData}
//                     cancel={cancel}
//                     changeMode={changeMode}
//                     drawnItemsRef={drawnItemsRef}
//                     newClusterData={newClusterData}
//                     setNewClusterData={setNewClusterData}
//                     clusters={clusters}
//                     setClusters={setClusters}
//                     partitions={partitions}
//                     setPartitionData={setPartitionData}
//                     drawStartRef={drawStartRef}
//                 />
//             ) : screen === "addPartitions" ? (
//                 <AddPartitions
//                     editData={changeMode === "create" ? "" : editData}
//                     cancel={cancel}
//                     changeMode={changeMode}
//                     drawnItemsRef={drawnItemsRef}
//                     newPartitionData={newPartitionData}
//                     setNewPartitionData={setNewPartitionData}
//                     onGetAllCluster={onGetAllCluster}
//                     onGetAllPartitions={onGetAllPartitions}
//                     clusters={clusters}
//                     setClusters={setClusters}
//                     partitions={partitions}
//                     setPartitionData={setPartitionData}
//                     drawStartRef={drawStartRef}
//                 />
//             ) : screen === "details" ? (
//                 <ClusterDetailsTab
//                     data={clusterdetails}
//                     cancel={cancel}
//                     changeMode={changeMode}
//                     drawnItemsRef={drawnItemsRef}
//                 />
//             ) : null}
//         </div>
//     );
// }
// !-------------------------------------------------------------------------------


import { useState, useEffect, useRef } from "react";
import Button from "../components/common/button";
import AddClusters from "../components/clusters/addcluster";
import MasterHeader from "../components/common/masterheader";
import ClusterList from "../components/clusters/clusrerlist";
import ClusterDetailsTab from "../components/clusters/clusterdetailstab";
import NewPagination from "../components/common/pagination";
import AddPartitions from "../components/clusters/addpartitions";

export default function Cluster() {
  const [screen, setScreen] = useState("cluster");
  const [searchText, setSearchText] = useState("");
  const [debouncedText, setDebouncedText] = useState("");
  const [changeMode, setChangeMode] = useState("create");
  const [editData, setEditData] = useState({});
  const [clusterdetails, setClusterDetails] = useState("");
  const [pageIndex, setPageIndex] = useState(1);
  const pageLimit = 10;

  const [clusters, setClusters] = useState([]);
  const [partitions, setPartitions] = useState([]);

  const [newClusterData, setNewClusterData] = useState({
    name: "",
    city: "",
    area: "",
    state: "",
    layer: null,
    latlngs: [],
  });

  const [newPartitionData, setNewPartitionData] = useState({
    name: "",
    city: "",
    area: "",
    state: "",
    layer: null,
    latlngs: [],
    fromCluster: null,
  });

  const drawnItemsRef = useRef();
  const drawStartRef = useRef();
  const inputRef = useRef();

  useEffect(() => {
    const savedClusters = JSON.parse(localStorage.getItem("offlineClusters") || "[]");
    const savedPartitions = JSON.parse(localStorage.getItem("offlinePartitions") || "[]");
    setClusters(savedClusters);
    setPartitions(savedPartitions);
  }, []);

  const saveClusters = (data) => {
    localStorage.setItem("offlineClusters", JSON.stringify(data));
    setClusters(data);
  };

  const savePartitions = (data) => {
    localStorage.setItem("offlinePartitions", JSON.stringify(data));
    setPartitions(data);
  };

  const handleClusterSave = (newCluster) => {
    const updated = clusters.filter((c) => c._id !== newCluster._id);
    updated.push(newCluster);
    saveClusters(updated);
    setScreen("cluster");
  };

  const handlePartitionSave = (newPartition) => {
    const updated = partitions.filter((p) => p._id !== newPartition._id);
    updated.push(newPartition);
    savePartitions(updated);
    setScreen("cluster");
  };

  // const handleDeleteCluster = (id) => {
  //   const filteredClusters = clusters.filter((c) => c._id !== id);
  //   const filteredPartitions = partitions.filter((p) => p.FROM_CLUSTER !== id);
  //   saveClusters(filteredClusters);
  //   savePartitions(filteredPartitions);
  // };

const handleDeleteCluster = (clusterId) => {
  const updatedClusters = clusters.filter(c => c._id !== clusterId);
  setClusters(updatedClusters);
  localStorage.setItem("offlineClusters", JSON.stringify(updatedClusters));

  const updatedPartitions = partitions.filter(p => p.FROM_CLUSTER !== clusterId);
  setPartitions(updatedPartitions);
  localStorage.setItem("offlinePartitions", JSON.stringify(updatedPartitions));

  // 🧹 Clean previewPolygons
  const preview = JSON.parse(localStorage.getItem("previewPolygons") || "{}");
  if (preview.clusters) {
    preview.clusters = preview.clusters.filter(c => c._id !== clusterId);
  }
  if (preview.partitions) {
    preview.partitions = preview.partitions.filter(p => p.FROM_CLUSTER !== clusterId);
  }
  localStorage.setItem("previewPolygons", JSON.stringify(preview));
};




  // const handleDeletePartition = (id) => {
  //   const filtered = partitions.filter((p) => p._id !== id);
  //   savePartitions(filtered);
  // };
  const handleDeletePartition = (partitionId) => {
  const updated = partitions.filter(p => p._id !== partitionId);
  setPartitions(updated);
  localStorage.setItem("offlinePartitions", JSON.stringify(updated));

  // 🧹 Clean up previewPolygons if it exists
  const preview = JSON.parse(localStorage.getItem("previewPolygons") || "{}");
  if (preview.partitions) {
    preview.partitions = preview.partitions.filter(p => p._id !== partitionId);
    localStorage.setItem("previewPolygons", JSON.stringify(preview));
  }

  // 🧹 Remove polygon from drawnItemsRef
  if (drawnItemsRef.current) {
    drawnItemsRef.current.eachLayer((layer) => {
      const latlngs = layer.getLatLngs()[0];
      const coords = latlngs.map((p) => [p.lng, p.lat]);
      coords.push(coords[0]);
      const layerPoly = turf.polygon([coords]);

      const deletedPartition = partitions.find((p) => p._id === partitionId);
      if (deletedPartition?.GEOMETRY?.coordinates?.[0]) {
        const deletedPoly = turf.polygon([deletedPartition.GEOMETRY.coordinates[0]]);
        if (turf.booleanEqual(layerPoly, deletedPoly)) {
          drawnItemsRef.current.removeLayer(layer);
        }
      }
    });
  }
};



  const handleEdit = (index) => {
    const cluster = clusters[index];
    setEditData(cluster);
    setChangeMode("update");
    setScreen("addCluster");
  };

  const handlePartitionEdit = (id) => {
    const editPart = partitions.find((p) => p._id === id);
    setEditData(editPart);
    setChangeMode("update");
    setScreen("addPartitions");
  };

const handlePreviewAll = () => {
  const cleanClusters = clusters.filter(Boolean);
  const cleanPartitions = partitions.filter(Boolean);
  localStorage.setItem(
    "previewPolygons",
    JSON.stringify({
      clusters: cleanClusters,
      partitions: cleanPartitions,
    })
  );
  localStorage.removeItem("editPolygon");
  window.open("/map-view", "_blank");
};



  const cancel = () => {
    setEditData({});
    setChangeMode("create");
    setNewClusterData({
      name: "",
      city: "",
      area: "",
      state: "",
      layer: null,
      latlngs: [],
    });
    setNewPartitionData({
      name: "",
      city: "",
      area: "",
      state: "",
      layer: null,
      latlngs: [],
      fromCluster: null,
    });
    setScreen("cluster");
  };

  const highlightMatch = (text, query) => {
    if (!query) return text;
    const parts = text.split(new RegExp(`(${query})`, "gi"));
    return parts.map((part, i) =>
      part.toLowerCase() === query.toLowerCase() ? (
        <span key={i} className="bg-yellow-200 px-1 rounded">{part}</span>
      ) : (
        part
      )
    );
  };

  useEffect(() => {
    const timeout = setTimeout(() => setDebouncedText(searchText), 300);
    return () => clearTimeout(timeout);
  }, [searchText]);
const [cityFilter, setCityFilter] = useState("");
const [stateFilter, setStateFilter] = useState("");
  const filteredData = clusters.filter((c) => {
  const matchesSearch = c.CLUSTER_NAME?.toLowerCase().includes(debouncedText.toLowerCase());
  const matchesCity = cityFilter ? c.CITY === cityFilter : true;
  const matchesState = stateFilter ? c.STATE === stateFilter : true;
  return matchesSearch && matchesCity && matchesState;
});

  const currentData = filteredData.slice(
    (pageIndex - 1) * pageLimit,
    pageIndex * pageLimit
  );


  return (
    <div className="h-full mt-20 sm:ml-8 px-4">
      {screen === "cluster" ? (
        <>
         <div className="mb-4">
  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">

    <div className="flex flex-col sm:flex-row sm:items-center gap-4 ">
      <MasterHeader
        title="Cluster"
        inputRef={inputRef}
        searchText={searchText}
        setSearchText={setSearchText}
      />

      <div className="flex flex-wrap gap-3">
        <select
          className="border border-gray-300 rounded px-3 py-1 text-sm"
          value={cityFilter}
          onChange={(e) => setCityFilter(e.target.value)}
        >
          <option value="">All Cities</option>
          {[...new Set(clusters.map((c) => c.CITY))].map((city) => (
            <option key={city} value={city}>
              {city}
            </option>
          ))}
        </select>
        <select
          className="border border-gray-300 rounded px-3 py-1 text-sm"
          value={stateFilter}
          onChange={(e) => setStateFilter(e.target.value)}
        >
          <option value="">All States</option>
          {[...new Set(clusters.map((c) => c.STATE))].map((state) => (
            <option key={state} value={state}>
              {state}
            </option>
          ))}
        </select>
      </div>
    </div>
    <div className="flex gap-2">
      <Button
        type="button"
        btnType="primary"
        title="Preview Polygons"
        onClick={() => {
          setEditData(null);
          setChangeMode("preview");
          setScreen("addPartitions");
        }}
      />
      <Button
        type="button"
        btnType="save"
        title="Add Cluster"
        onClick={() => {
          setChangeMode("create");
          setScreen("addCluster");
        }}
      />
    </div>
  </div>
</div>

          <ClusterList
            clusters={currentData}
            partitions={partitions}
            editForm={handleEdit}
            deleteItem={handleDeleteCluster}
            handlePartitionEdit={handlePartitionEdit}
            handleDeletePartition={handleDeletePartition}
            highlightMatch={highlightMatch}
            debouncedText={debouncedText}
            showDetails={(data) => {
              setClusterDetails(data);
              setScreen("details");
            }}

            addPartForm={(cluster) => {
              setEditData(cluster);
              setNewPartitionData({
                name: "",
                city: "",
                area: "",
                state: "",
                layer: null,
                latlngs: [],
                fromCluster: cluster._id,
              });
              setChangeMode("create");
              setScreen("addPartitions");
            }}
          />

          <NewPagination
            containerstyle="w-full"
            totalRecords={filteredData.length}
            recordsPerPage={pageLimit}
            currentPage={pageIndex}
            paginationClick={setPageIndex}
          />
        </>
      ) : screen === "addCluster" ? (
        <AddClusters
          cancel={cancel}
          changeMode={changeMode}
          drawnItemsRef={drawnItemsRef}
          drawStartRef={drawStartRef}
          clusters={clusters}
          setClusters={saveClusters}
          newClusterData={newClusterData}
          setNewClusterData={setNewClusterData}
          editData={editData}
          onSave={handleClusterSave}
        />
      ) : screen === "addPartitions" ? (
        <AddPartitions
          cancel={cancel}
          changeMode={changeMode}
          drawnItemsRef={drawnItemsRef}
          drawStartRef={drawStartRef}
          clusters={clusters}
          partitions={partitions}
          newPartitionData={newPartitionData}
          setNewPartitionData={setNewPartitionData}
          editData={editData}
          onSave={handlePartitionSave}
        />
      ) : screen === "details" ? (
  <ClusterDetailsTab
    data={clusterdetails}
    cancel={cancel}
    clusters={clusters}
    partitions={partitions}
  />
) : null
}
    </div>
  );
} 
// import { useState, useRef, useEffect } from "react";
// import { useNavigate, useParams, useLocation } from "react-router-dom";
// import Button from "../components/common/button";
// import MasterHeader from "../components/common/masterheader";
// import NewPagination from "../components/common/pagination";
// import ZonesDetailsTab from "../components/zones/zonesdetailstab";
// import ZonesList from "../components/zones/zoneslist";
// import AddZones from "../components/zones/addzones";
// import { zones } from "../components/config/data";
// import ComboBox from "../components/common/combobox";
// import ZonesList1 from "../components/zones/zonelist1";
// import ZonesList2 from "../components/zones/zonelist2";
// import ZonesList3 from "../components/zones/zoneslist3";

// export default function Zones({ mode = "list" }) {
//     const navigate = useNavigate();
//     const params = useParams();
//     const location = useLocation();

//     const [searchText, setSearchText] = useState("");
//     const [filterByState, setFilterByState] = useState("");
//     const [status, setStatus] = useState("");
//     const [debouncedText, setDebouncedText] = useState("");
//     const [changeMode, setChangeMode] = useState(mode === "edit" ? "edit" : "create");
//     const [editData, setEditData] = useState({});
//     const [Zonedetails, setZoneDetails] = useState("");
//     const [zoness, setZones] = useState(zones || []);
//     const [pageIndex, setPageIndex] = useState(1);
//     const pageLimit = 10;
//     const inputRef = useRef();
//     const nameInputRef = useRef(null);
//     const mapRef = useRef();
//     const drawnItemsRef = useRef(new L.FeatureGroup());
//     const [zonesPayload, setZonesPayload] = useState({
//         name: "",
//         city: "",
//         area: "",
//         state: ""
//     });
//     const [editingIndex, setEditingIndex] = useState(null);

//     const currentScreen = location.pathname.includes("/add") || location.pathname.includes("/edit")
//         ? "addZone"
//         : location.pathname.includes("/details")
//             ? "details"
//             : "zone";

//     const addForm = () => {
//         setChangeMode("create");
//         navigate("/zones/add");
//         setZonesPayload({
//             name: "",
//             city: "",
//             area: "",
//             state: ""
//         })
//     };

//     const editForm = (index, mode) => {
//         handleEdit(index);
//         setChangeMode(mode);
//         navigate(`/zones/edit/${index}`);
//     };

//     const showDetails = (item) => {
//         setZoneDetails(item);
//         navigate(`/zones/details/${item._id}`);
//     };

//     const cancel = () => {
//         // Remove the selected drawing layer (if any)
//         if (zonesPayload?.layer && drawnItemsRef?.current?.hasLayer(zonesPayload.layer)) {
//             drawnItemsRef.current.removeLayer(zonesPayload.layer);
//         }

//         // Reset payload
//         setZonesPayload({ name: "", city: "", area: "", layer: null, state: "" });

//         // Switch to create mode and navigate
//         setChangeMode("create");
//         navigate("/zones");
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

//     useEffect(() => {
//         const delayDebounce = setTimeout(() => {
//             setDebouncedText(searchText);
//         }, 300);
//         return () => clearTimeout(delayDebounce);
//     }, [searchText]);

//     // const filteredData =
//     //     debouncedText === "" ? zoness : searchData(zoness, debouncedText);

//     const statusMap = {
//         active: 2,
//         inactive: 1,
//         archived: 3,
//     };

//     const filteredData = zoness.filter((zone) => {
//         const matchesSearch = !debouncedText || zone?.ZONE_NAME?.toLowerCase().includes(debouncedText.toLowerCase());
//         const matchesState = !filterByState || zone?.STATE === filterByState;
//         const matchesStatus = !status || zone?.STATUS === statusMap[status.toLowerCase()];

//         return matchesSearch && matchesState && matchesStatus;
//     });
//     const indexOfLastData = pageIndex * pageLimit;
//     const indexOfFirstData = indexOfLastData - pageLimit;
//     const currentData = filteredData?.slice(indexOfFirstData, indexOfLastData);

//     const paginationClick = (page_number) => {
//         setPageIndex(page_number);
//     };

//     const handleEdit = (index) => {
//         const zoneToEdit = zoness[index];
//         setEditData(zoneToEdit);

//         const { GEOMETRY } = zoneToEdit;
//         const coordinates = GEOMETRY?.coordinates?.[0];
//         if (!coordinates) return;

//         const latlngs = coordinates.map(([lng, lat]) => ({ lat, lng }));

//         const polygonLayer = L.polygon(latlngs, {
//             color: 'orange',
//             weight: 2,
//         });

//         drawnItemsRef.current.eachLayer(layer => {
//             if (layer.options.clusterId === zoneToEdit._id) {
//                 drawnItemsRef.current.removeLayer(layer);
//             }
//         });

//         polygonLayer.options.clusterId = zoneToEdit._id;
//         polygonLayer.editing.enable();

//         polygonLayer.on('edit', () => {
//             updateZoneDataFromLayer("cluster", polygonLayer);
//         });

//         drawnItemsRef.current.addLayer(polygonLayer);

//         const bounds = L.latLngBounds(latlngs);
//         if (mapRef.current && bounds.isValid()) {
//             const center = bounds.getCenter();
//             mapRef.current.setView(center, 15);
//         }

//         setZonesPayload({
//             name: zoneToEdit.ZONE_NAME,
//             area: zoneToEdit.AREA,
//             city: zoneToEdit.CITY,
//             state: zoneToEdit.STATE,
//             layer: polygonLayer,
//             rawLatLngs: latlngs,
//         });

//         setEditingIndex(index);
//         setTimeout(() => {
//             nameInputRef.current?.focus();
//         }, 100);
//     };

//     const deleteItem = (index) => {
//         const zoneToDelete = zoness[index];
//         if (!zoneToDelete) return;

//         if (drawnItemsRef.current) {
//             drawnItemsRef.current.eachLayer((layer) => {
//                 if (layer.options.clusterId === zoneToDelete._id) {
//                     drawnItemsRef.current.removeLayer(layer);
//                 }
//             });
//         }

//         setZones((prevZones) => prevZones.filter((_, i) => i !== index));
//     };
//     const states = [
//         'Andhra Pradesh',
//         'Arunachal Pradesh',
//         'Assam',
//         'Bihar',
//         'Chhattisgarh',
//         'Goa',
//         'Gujarat',
//         'Haryana',
//         'Himachal Pradesh',
//         'Jharkhand',
//         'Karnataka',
//         'Kerala',
//         'Madhya Pradesh',
//         'Maharashtra',
//         'Manipur',
//         'Meghalaya',
//         'Mizoram',
//         'Nagaland',
//         'Odisha',
//         'Punjab',
//         'Rajasthan',
//         'Sikkim',
//         'Tamil Nadu',
//         'Telangana',
//         'Tripura',
//         'Uttar Pradesh',
//         'Uttarakhand',
//         'West Bengal'
//     ];

//     return (
//         <div className="h-full mt-20 ml-6">
//             {currentScreen === "zone" ? (
//                 <div className="relative px-4">
//                     <div className="flex flex-col gap-4 md:flex-row md:justify-between">
//                         <div className="flex flex-col gap-4 sm:flex-row">
//                             <MasterHeader
//                                 title={"Zone"}
//                                 inputRef={inputRef}
//                                 searchText={searchText}
//                                 setSearchText={setSearchText}
//                             />
//                             <ComboBox title="State" value={filterByState} placeholder="Enter State" data={states || []} onChange={(val) => setFilterByState(val)} />
//                             <ComboBox title="Status" value={status} placeholder="Enter Status" data={["active", "inactive", "archived"] || []} onChange={(val) => setStatus(val)} />
//                         </div>
//                         <div>
//                             <Button
//                                 type={"button"}
//                                 btnType={"save"}
//                                 title={"Add Zone"}
//                                 onClick={addForm}
//                             />
//                         </div>
//                     </div>
//                     <>
//                         <div className="mt-10">
//                             <p className="font-bold text-2xl text-center">List 1</p>
//                             <ZonesList
//                                 zones={currentData}
//                                 editForm={editForm}
//                                 deleteItem={deleteItem}
//                                 highlightMatch={highlightMatch}
//                                 debouncedText={debouncedText}
//                                 showDetails={showDetails}
//                             />
//                         </div>
//                         <div className="my-10">
//                             <p className="font-bold text-2xl text-center">List 2</p>
//                             <ZonesList1
//                                 zones={currentData}
//                                 editForm={editForm}
//                                 deleteItem={deleteItem}
//                                 highlightMatch={highlightMatch}
//                                 debouncedText={debouncedText}
//                                 showDetails={showDetails}
//                             />
//                         </div>
//                         <div className="mt-10">
//                             <p className="font-bold text-2xl text-center">List 3</p>
//                             <ZonesList2
//                                 zones={currentData}
//                                 editForm={editForm}
//                                 deleteItem={deleteItem}
//                                 highlightMatch={highlightMatch}
//                                 debouncedText={debouncedText}
//                                 showDetails={showDetails}
//                             />
//                         </div>
//                         <div className="mt-10">
//                             <p className="font-bold text-2xl text-center">List 4</p>
//                             <ZonesList3
//                                 zones={currentData}
//                                 editForm={editForm}
//                                 deleteItem={deleteItem}
//                                 highlightMatch={highlightMatch}
//                                 debouncedText={debouncedText}
//                                 showDetails={showDetails}
//                             />
//                         </div>
//                         <NewPagination
//                             containerstyle={"w-full fixed bottom-0"}
//                             totalRecords={filteredData?.length}
//                             recordsPerPage={pageLimit}
//                             currentPage={pageIndex}
//                             paginationClick={paginationClick}
//                         />
//                     </>
//                 </div>
//             ) : currentScreen === "addZone" ? (
//                 <AddZones
//                     editData={changeMode === "create" ? "" : editData}
//                     cancel={cancel}
//                     changeMode={changeMode}
//                     drawnItemsRef={drawnItemsRef}
//                     zones={zoness}
//                     editingIndex={editingIndex}
//                     zonesPayload={zonesPayload}
//                     setZonesPayload={setZonesPayload}
//                     nameInputRef={nameInputRef}
//                     states={states}
//                 />
//             ) : currentScreen === "details" ? (
//                 <ZonesDetailsTab
//                     data={Zonedetails}
//                     cancel={cancel}
//                     changeMode={changeMode}
//                     drawnItemsRef={drawnItemsRef}
//                 />
//             ) : null}
//         </div>
//     );
// }

// !------------------------------------------------------------------------------------------------


import { useState, useRef, useEffect } from "react";
import { useNavigate, useParams, useLocation } from "react-router-dom";
import Button from "../components/common/button";
import MasterHeader from "../components/common/masterheader";
import NewPagination from "../components/common/pagination";
import ZonesDetailsTab from "../components/zones/zonesdetailstab";
import ZonesList3 from "../components/zones/zoneslist3";
import AddZones from "../components/zones/addzones";
import ComboBox from "../components/common/combobox";
import L from "leaflet";

export default function Zones({ mode = "list" }) {
  const navigate = useNavigate();
  const location = useLocation();

  const [zoness, setZones] = useState([]);
  const [searchText, setSearchText] = useState("");
  const [filterByState, setFilterByState] = useState("");
  const [status, setStatus] = useState("");
  const [debouncedText, setDebouncedText] = useState("");
  const [changeMode, setChangeMode] = useState(mode === "edit" ? "edit" : "create");
  const [editData, setEditData] = useState({});
  const [Zonedetails, setZoneDetails] = useState("");
  const [pageIndex, setPageIndex] = useState(1);
  const [zonesPayload, setZonesPayload] = useState({
    name: "",
    city: "",
    area: "",
    state: ""
  });

  const inputRef = useRef();
  const nameInputRef = useRef();
  const mapRef = useRef();
  const drawnItemsRef = useRef(new L.FeatureGroup());
  const [editingIndex, setEditingIndex] = useState(null);

  const pageLimit = 10;

  const states = [
    'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh',
    'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jharkhand',
    'Karnataka', 'Kerala', 'Madhya Pradesh', 'Maharashtra', 'Manipur',
    'Meghalaya', 'Mizoram', 'Nagaland', 'Odisha', 'Punjab',
    'Rajasthan', 'Sikkim', 'Tamil Nadu', 'Telangana', 'Tripura',
    'Uttar Pradesh', 'Uttarakhand', 'West Bengal'
  ];

  const currentScreen = location.pathname.includes("/add") || location.pathname.includes("/edit")
    ? "addZone"
    : location.pathname.includes("/details")
    ? "details"
    : "zone";

  const fetchZones = async () => {
    try {
      const res = await fetch("/api/zones");
      const data = await res.json();
      setZones(data?.zones || []);
    } catch (err) {
      console.error("Error fetching zones:", err);
    }
  };

  useEffect(() => {
    fetchZones();
  }, []);

  useEffect(() => {
    const delay = setTimeout(() => {
      setDebouncedText(searchText);
    }, 300);
    return () => clearTimeout(delay);
  }, [searchText]);

  const highlightMatch = (text, query) => {
    if (!query) return text;
    const parts = text.split(new RegExp(`(${query})`, "gi"));
    return parts.map((part, i) =>
      part.toLowerCase() === query.toLowerCase() ? (
        <span key={i} className="bg-yellow-200 font-semibold px-1 py-0.5">{part}</span>
      ) : part
    );
  };

  const statusMap = { active: 2, inactive: 1, archived: 3 };

  const filteredData = zoness.filter((zone) => {
    const matchesSearch = !debouncedText || zone?.ZONE_NAME?.toLowerCase().includes(debouncedText.toLowerCase());
    const matchesState = !filterByState || zone?.STATE === filterByState;
    const matchesStatus = !status || zone?.STATUS === statusMap[status.toLowerCase()];
    return matchesSearch && matchesState && matchesStatus;
  });

  const currentData = filteredData.slice((pageIndex - 1) * pageLimit, pageIndex * pageLimit);

  const paginationClick = (page_number) => {
    setPageIndex(page_number);
  };

  const addForm = () => {
    setChangeMode("create");
    setZonesPayload({ name: "", city: "", area: "", state: "" });
    navigate("/zones/add");
  };

  const cancel = () => {
    if (zonesPayload?.layer && drawnItemsRef.current?.hasLayer(zonesPayload.layer)) {
      drawnItemsRef.current.removeLayer(zonesPayload.layer);
    }
    setZonesPayload({ name: "", city: "", area: "", state: "", layer: null });
    setChangeMode("create");
    navigate("/zones");
  };

  const editForm = (index, mode) => {
    handleEdit(index);
    setChangeMode(mode);
    navigate(`/zones/edit/${index}`);
  };

  const handleEdit = (index) => {
    const zone = zoness[index];
    setEditData(zone);

    const coords = zone?.GEOMETRY?.coordinates?.[0];
    if (!coords) return;

    const latlngs = coords.map(([lng, lat]) => ({ lat, lng }));

    const polygonLayer = L.polygon(latlngs, { color: 'orange', weight: 2 });
    polygonLayer.options.clusterId = zone._id;
    polygonLayer.editing.enable();

    drawnItemsRef.current.eachLayer(layer => {
      if (layer.options.clusterId === zone._id) {
        drawnItemsRef.current.removeLayer(layer);
      }
    });

    drawnItemsRef.current.addLayer(polygonLayer);

    const bounds = L.latLngBounds(latlngs);
    if (mapRef.current && bounds.isValid()) {
      mapRef.current.setView(bounds.getCenter(), 15);
    }

    setZonesPayload({
      name: zone.ZONE_NAME,
      area: zone.AREA,
      city: zone.CITY,
      state: zone.STATE,
      layer: polygonLayer,
      rawLatLngs: latlngs,
    });

    setEditingIndex(index);
    setTimeout(() => nameInputRef.current?.focus(), 100);
  };

  const deleteItem = (index) => {
    const zone = zoness[index];
    if (!zone) return;

    drawnItemsRef.current.eachLayer(layer => {
      if (layer.options.clusterId === zone._id) {
        drawnItemsRef.current.removeLayer(layer);
      }
    });

    setZones((prev) => prev.filter((_, i) => i !== index));
  };

  const showDetails = (zone) => {
    setZoneDetails(zone);
    navigate(`/zones/details/${zone._id}`);
  };

  return (
    <div className="h-full mt-20 ml-6">
      {currentScreen === "zone" ? (
        <div className="relative px-4">
          <div className="flex flex-col gap-4 md:flex-row md:justify-between">
            <div className="flex flex-col gap-4 sm:flex-row">
              <MasterHeader
                title="Zone"
                inputRef={inputRef}
                searchText={searchText}
                setSearchText={setSearchText}
              />
              <ComboBox
                title="State"
                value={filterByState}
                placeholder="Enter State"
                data={states}
                onChange={(val) => setFilterByState(val)}
              />
              <ComboBox
                title="Status"
                value={status}
                placeholder="Enter Status"
                data={["active", "inactive", "archived"]}
                onChange={(val) => setStatus(val)}
              />
            </div>
            <Button title="Add Zone" type="button" btnType="save" onClick={addForm} />
          </div>

          <div className="mt-10">
            <ZonesList3
              zones={currentData}
              editForm={editForm}
              deleteItem={deleteItem}
              highlightMatch={highlightMatch}
              debouncedText={debouncedText}
              showDetails={showDetails}
            />
          </div>

          <NewPagination
            containerstyle="w-full fixed bottom-0"
            totalRecords={filteredData.length}
            recordsPerPage={pageLimit}
            currentPage={pageIndex}
            paginationClick={paginationClick}
          />
        </div>
      ) : currentScreen === "addZone" ? (
        <AddZones
            editData={changeMode === "create" ? "" : editData}
            cancel={cancel}
            changeMode={changeMode}
            drawnItemsRef={drawnItemsRef}
            zones={zoness}
            setZones={setZones}
            editingIndex={editingIndex}
            zonesPayload={zonesPayload}
            setZonesPayload={setZonesPayload}
            nameInputRef={nameInputRef}
            states={states}
        />

      ) : currentScreen === "details" ? (
        <ZonesDetailsTab
          data={Zonedetails}
          cancel={cancel}
          changeMode={changeMode}
          drawnItemsRef={drawnItemsRef}
        />
      ) : null}
    </div>
  );
}

import { useState, useRef, useEffect, useContext } from "react";
import Button from "../components/common/button";
import MasterHeader from "../components/common/masterheader";
import NewPagination from "../components/common/pagination";
import ZonesDetailsTab from "../components/zones/zonesdetailstab";
import ZonesList from "../components/zones/zoneslist";
import AddZones from "../components/zones/addzones";
import { zones } from "../components/config/data"
export default function Zones() {
    const [screen, setScreen] = useState("zone");
    const [searchText, setSearchText] = useState("");
    const [debouncedText, setDebouncedText] = useState("");
    const [changeMode, setChangeMode] = useState("create");
    const [editData, setEditData] = useState({});
    const [Zonedetails, setZoneDetails] = useState("")
    const [zoness, setZones] = useState(zones || [])
    const [pageIndex, setPageIndex] = useState(1);
    const pageLimit = 10;
    const inputRef = useRef();
    const [zonesPayload, setZonesPayload] = useState({
        name: "",
        city: "",
        area: "",
        state: ""
    });
    const [editingIndex, setEditingIndex] = useState(null);
    const nameInputRef = useRef(null);
    const mapRef = useRef();
    const drawnItemsRef = useRef(new L.FeatureGroup());

    const SelectMode = (type) => {
        setChangeMode(type);
    };

    const addForm = () => {
        setScreen("addZone");
        SelectMode("create");
    };

    const editForm = (index, mode) => {
        setScreen("addZone");
        handleEdit(index)
        setChangeMode(mode);
    };

    const showDetails = (item) => {
        setZoneDetails(item);
        setScreen("details");
    };

    const cancel = () => {
        setScreen("zone");
        setChangeMode("create");
    };

    const searchData = (items, query) => {
        return items.filter((itm) =>
            itm?.ZONE_NAME?.toLowerCase().includes(query.toLowerCase())
        );
    };

    const highlightMatch = (text, query) => {
        if (!query) return text;
        const parts = text.split(new RegExp(`(${query})`, "gi"));
        return parts.map((part, index) =>
            part.toLowerCase() === query.toLowerCase() ? (
                <span key={index} className="bg-yellow-200 font-semibold px-1 py-0.5">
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


    const filteredData =
        debouncedText === "" ? zoness : searchData(zoness, debouncedText);
    const indexOfLastData = pageIndex * pageLimit;
    const indexOfFirstData = indexOfLastData - pageLimit;
    const currentData = filteredData?.slice(indexOfFirstData, indexOfLastData);

    const paginationClick = (page_number) => {
        setPageIndex(page_number);
    };

    const handleEdit = (index) => {
        const zoneToEdit = zoness[index];
        setEditData(zoneToEdit);

        const { GEOMETRY } = zoneToEdit;
        const coordinates = GEOMETRY?.coordinates?.[0];
        if (!coordinates) return;

        // Convert [lng, lat] to [lat, lng] for Leaflet
        const latlngs = coordinates.map(([lng, lat]) => ({ lat, lng }));

        // Create a polygon layer for editing
        const polygonLayer = L.polygon(latlngs, {
            color: 'orange',
            weight: 2,
        });

        // Remove any existing layer with the same ID
        drawnItemsRef.current.eachLayer(layer => {
            if (layer.options.clusterId === zoneToEdit._id) {
                drawnItemsRef.current.removeLayer(layer);
            }
        });

        // Add clusterId for reference and enable editing
        polygonLayer.options.clusterId = zoneToEdit._id;
        polygonLayer.editing.enable();

        // 🔄 Add edit listener for overlap validation
        polygonLayer.on('edit', () => {
            updateZoneDataFromLayer("cluster", polygonLayer);
        });

        drawnItemsRef.current.addLayer(polygonLayer);

        // ✅ Auto-zoom using raw coordinates
        const bounds = L.latLngBounds(latlngs);
        if (mapRef.current && bounds.isValid()) {
            const center = bounds.getCenter();
            mapRef.current.setView(center, 15); // 🔍 fixed zoom level
            // Alternatively: mapRef.current.fitBounds(bounds, { padding: [20, 20] });
        }

        // Update form state
        setZonesPayload({
            name: zoneToEdit.ZONE_NAME,
            area: zoneToEdit.AREA,
            city: zoneToEdit.CITY,
            state: zoneToEdit.STATE,
            layer: polygonLayer,
            rawLatLngs: latlngs,
        });

        setEditingIndex(index);
        setTimeout(() => {
            nameInputRef.current?.focus();
        }, 100);
    };

    const deleteItem = (index) => {
        const zoneToDelete = zoness[index];
        if (!zoneToDelete) return;

        // Remove layer from map
        if (drawnItemsRef.current) {
            drawnItemsRef.current.eachLayer((layer) => {
                if (layer.options.clusterId === zoneToDelete._id) {
                    drawnItemsRef.current.removeLayer(layer);
                }
            });
        }

        setZones((prevZones) => prevZones.filter((_, i) => i !== index));
    };

    return (
        <div className="h-full mt-20 ml-6 sm:ml-16">
            {screen === "zone" ? (
                <div className="relative px-4">
                    <div className="flex flex-col gap-4 md:flex-row md:justify-between">
                        <MasterHeader
                            title={"Zone"}
                            inputRef={inputRef}
                            searchText={searchText}
                            setSearchText={setSearchText}
                        />
                        <div>
                            <Button
                                type={"button"}
                                btnType={"save"}
                                title={"Add Zone"}
                                onClick={addForm}
                            />
                        </div>
                    </div>
                    <>
                        <ZonesList
                            zones={currentData}
                            editForm={editForm}
                            deleteItem={deleteItem}
                            highlightMatch={highlightMatch}
                            debouncedText={debouncedText}
                            showDetails={showDetails}
                        />
                        <NewPagination
                            containerstyle={"w-full fixed bottom-0"}
                            totalRecords={filteredData?.length}
                            recordsPerPage={pageLimit}
                            currentPage={pageIndex}
                            paginationClick={paginationClick}
                        />
                    </>

                </div>
            ) : screen === "addZone" ? (
                <AddZones
                    editData={changeMode === "create" ? "" : editData}
                    cancel={cancel}
                    changeMode={changeMode}
                    drawnItemsRef={drawnItemsRef}
                    zones={zoness}
                    editingIndex={editingIndex}
                    zonesPayload={zonesPayload}
                    setZonesPayload={setZonesPayload}
                    nameInputRef={nameInputRef}
                />
            ) : screen === "details" ? (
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

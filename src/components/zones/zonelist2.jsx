import { useState } from "react";
import { Pencil, Trash2, Info } from "lucide-react";

const tabs = ["All", "Active", "Inactive"];

const zones = [
    {
        _id: "68417606f761710ddc8105ae",
        ZONE_NAME: "ToliChowki Zone",
        CITY: "ToliChowki",
        STATE: "Telangana",
        AREA: "1.73",
        STATUS: 2,
        UPDATED_ON: "2025-06-25T15:02:07.880Z",
    },
    {
        _id: "68417606f761710ddc8105af",
        ZONE_NAME: "Madhapur Zone",
        CITY: "Madhapur",
        STATE: "Telangana",
        AREA: "3.2",
        STATUS: 1,
        UPDATED_ON: "2025-06-20T10:02:07.880Z",
    },
];

const StatusChip = ({ status }) => {
    const base = "text-xs px-2 py-0.5 rounded-full font-medium";
    const map = {
        2: `${base} bg-green-100 text-green-700`, // Active
        1: `${base} bg-red-100 text-red-600`, // Inactive
    };
    return <span className={map[status] || base}>{status === 2 ? "Active" : "Inactive"}</span>;
};

const CircularArea = ({ area }) => {
    const percent = Math.min((parseFloat(area) / 10) * 100, 100); // scale to 100%
    return (
        <div className="relative w-12 h-12">
            <svg className="w-12 h-12 transform -rotate-90" viewBox="0 0 36 36">
                <path
                    className="text-blue-200"
                    stroke="currentColor"
                    strokeWidth="3"
                    fill="none"
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                />
                <path
                    className="text-blue-500"
                    stroke="currentColor"
                    strokeWidth="3"
                    strokeDasharray={`${percent}, 100`}
                    fill="none"
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center text-[10px] font-semibold text-gray-700 text-center leading-tight">
                {area}
            </div>
        </div>
    );
};

export default function ZonesList2(props) {
    const { zones, showDetails, editForm, deleteItem, highlightMatch, debouncedText } = props
    const [activeTab, setActiveTab] = useState("All");

    const filtered =
        activeTab === "All"
            ? zones
            : zones.filter((z) =>
                activeTab === "Active" ? z.STATUS === 2 : z.STATUS !== 2
            );

    return (
        <div>
            {/* Tabs */}
            <div className="flex gap-4 mb-4 border-b pb-2">
                {tabs.map((tab) => (
                    <button
                        key={tab}
                        onClick={() => setActiveTab(tab)}
                        className={`text-sm font-medium ${activeTab === tab
                            ? "text-indigo-600 border-b-2 border-indigo-600"
                            : "text-gray-500"
                            } pb-1`}
                    >
                        {tab}
                    </button>
                ))}
            </div>

            {/* Zone Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {filtered.map((zone, index) => (
                    <div
                        key={index}
                        className="bg-white rounded-xl shadow-sm p-4 flex justify-between items-center"
                    >
                        <div>
                            <h3 className="text-sm font-semibold text-gray-800">
                                {highlightMatch(zone.ZONE_NAME, debouncedText)}
                            </h3>
                            <p className="text-xs text-gray-400">
                                {zone.CITY}, {zone.STATE} •{" "}
                                {new Date(zone.UPDATED_ON).toLocaleDateString()}
                            </p>
                        </div>

                        <div className="flex flex-col items-end space-y-2">
                            <StatusChip status={zone.STATUS} />
                            <CircularArea area={zone.AREA} />
                            <div className="flex gap-2 mt-1">
                                <button
                                    onClick={() => showDetails(zone)}
                                    className="text-blue-600 hover:text-blue-800"
                                    title="Details"
                                >
                                    <Info size={16} />
                                </button>
                                <button
                                    onClick={() => editForm(index, "update")}
                                    className="text-green-600 hover:text-green-800"
                                    title="Edit"
                                >
                                    <Pencil size={16} />
                                </button>
                                <button
                                    onClick={() => deleteItem(index)}
                                    className="text-red-600 hover:text-red-800"
                                    title="Delete"
                                >
                                    <Trash2 size={16} />
                                </button>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}

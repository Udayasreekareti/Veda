import { useState } from "react";
import { Pencil, Trash2, Info } from "lucide-react";
import { ChevronDownIcon ,ChevronUpIcon} from '@heroicons/react/24/solid';

function AccordionZone({ zone, onEdit, onDelete, onDetails, highlightMatch, debouncedText }) {
    const [open, setOpen] = useState(false);

    return (
        <div className="bg-white border border-gray-200 rounded-xl shadow-sm mb-3">
            <div
                onClick={() => setOpen(!open)}
                className="flex justify-between items-center px-4 py-3 cursor-pointer hover:bg-gray-50"
            >
                <div>
                    <h3 className="text-sm font-semibold text-gray-800">{highlightMatch(zone.ZONE_NAME, debouncedText)}</h3>
                    <p className="text-xs text-gray-400">
                        {zone.CITY}, {zone.STATE} •{" "}
                        {new Date(zone.UPDATED_ON).toLocaleDateString()}
                    </p>
                </div>
                <span className="text-xs text-gray-500">{open ? <ChevronUpIcon width={25} height={25} color='fill-slate-500' /> : <ChevronDownIcon width={25} height={25} color='fill-slate-500' />}</span>
            </div>

            {open && (
                <div className="px-4 pb-4 space-y-2">
                    <div className="flex items-center justify-between">
                        <span className="text-sm text-gray-600">Area</span>
                        <span className="text-sm font-medium bg-indigo-100 text-indigo-700 px-3 py-1 rounded-full">
                            {zone.AREA} sq. km
                        </span>
                    </div>

                    <div className="flex gap-3 mt-2">
                        <button
                            onClick={() => onDetails(zone)}
                            className="text-xs px-3 py-1 rounded bg-blue-100 text-blue-700 flex items-center gap-1"
                        >
                            <Info size={14} /> Details
                        </button>
                        <button
                            onClick={() => onEdit(zone)}
                            className="text-xs px-3 py-1 rounded bg-green-100 text-green-700 flex items-center gap-1"
                        >
                            <Pencil size={14} /> Edit
                        </button>
                        <button
                            onClick={() => onDelete(zone)}
                            className="text-xs px-3 py-1 rounded bg-red-100 text-red-600 flex items-center gap-1"
                        >
                            <Trash2 size={14} /> Delete
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}

export default function ZonesList1(props) {
    const { zones, showDetails, editForm, deleteItem, highlightMatch, debouncedText } = props

    return (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {zones.map((zone, index) => (
                <AccordionZone
                    key={zone._id}
                    zone={zone}
                    onEdit={() => editForm(index, "update")}
                    onDelete={() => deleteItem(index)}
                    onView={() => showDetails(zone)}
                    highlightMatch={highlightMatch}
                    debouncedText={debouncedText}
                />
            ))}
        </div>
    );
}

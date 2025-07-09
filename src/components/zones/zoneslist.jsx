import { PencilIcon, TrashIcon } from "@heroicons/react/20/solid";
import DetailsButton from "../common/detailsbutton";

const cellClass = "whitespace-nowrap px-3 py-4 text-sm";

function ZonesList(props) {
    const { zones, showDetails, editForm, deleteItem, highlightMatch, debouncedText } = props;
    return (
        <div className="mt-6">
            {zones && zones.length > 0 ? (
                <table className="min-w-full text-xs border border-gray-100">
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
                        {zones.map((zone, index) => (
                            <tr key={index} className="border-t">
                                <td className="p-2">{highlightMatch(zone.ZONE_NAME, debouncedText)}</td>
                                <td className="p-2">{zone.CITY}</td>
                                <td className="p-2">{zone.STATE}</td>
                                <td className="p-2">{zone.AREA}</td>
                                <td className="p-2 flex gap-2">
                                    <button onClick={() => editForm(index, "update")} title="Edit">
                                        <PencilIcon className="h-5 w-5 text-yellow-500 hover:text-yellow-700" />
                                    </button>
                                    <button onClick={() => deleteItem(zone._id)} title="Delete">
                                        <TrashIcon className="h-5 w-5 text-red-500 hover:text-red-700" />
                                    </button>
                                    <td className={`${cellClass} text-right font-medium`}>
                                        <DetailsButton onClick={() => showDetails(zone)} color={"blue"}>Details</DetailsButton>
                                    </td>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            ) : (
                <p className="text-xs italic text-gray-400">No Zones added yet.</p>
            )}
        </div>
    );
}

export default ZonesList;

import { Pencil, Trash2, Info } from "lucide-react";

export default function ZoneList3(props) {
    const { zones, showDetails, editForm, deleteItem, highlightMatch, debouncedText } = props
    return (
        <table className="min-w-full mt-5 table-auto text-sm text-left bg-white rounded-xl overflow-hidden shadow">
            <thead className="bg-gray-100 text-gray-600">
                <tr>
                    <th className="py-2 px-4">Zone Name</th>
                    <th className="py-2 px-4">Location</th>
                    <th className="py-2 px-4">Area</th>
                    <th className="py-2 px-4">Updated On</th>
                    <th className="py-2 px-4 text-center">Actions</th>
                </tr>
            </thead>
            <tbody>
                {zones.map((zone, index) => (
                    <tr key={zone._id} className="hover:bg-gray-50">
                        <td className="py-2 px-4 font-medium text-gray-800">{highlightMatch(zone.ZONE_NAME, debouncedText)}</td>
                        <td className="py-2 px-4 text-gray-600">
                            {zone.CITY}, {zone.STATE}
                        </td>
                        <td className="py-2 px-4 text-indigo-600 font-medium">
                            {zone.AREA} sq. km
                        </td>
                        <td className="py-2 px-4 text-gray-500">
                            {new Date(zone.UPDATED_ON).toLocaleDateString()}
                        </td>
                        <td className="py-2 px-4">
                            <div className="flex justify-center gap-2">
                                <button
                                    onClick={() => showDetails(zone)}
                                    className="p-1 text-blue-400 hover:text-blue-600"
                                    title="Details"
                                >
                                    <Info size={16} />
                                </button>
                                <button
                                    onClick={() => editForm(index, "update")}
                                    className="p-1 text-green-400 hover:text-green-600"
                                    title="Edit"
                                >
                                    <Pencil size={16} />
                                </button>
                                <button
                                    onClick={() => deleteItem(index)}
                                    className="p-1 text-red-400 hover:text-red-600"
                                    title="Delete"
                                >
                                    <Trash2 size={16} />
                                </button>
                            </div>
                        </td>
                    </tr>
                ))}
            </tbody>
        </table>
    );
}

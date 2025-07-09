import { PencilIcon, TrashIcon, EyeIcon } from '@heroicons/react/24/outline';

function ZonesList(props) {
    const { zones, showDetails, editForm, deleteItem, highlightMatch, debouncedText } = props;
    return (
        <div className="mt-2 bg-white rounded-xl shadow">
            <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200 text-sm">
                    <thead className="bg-gray-50 text-gray-700">
                        <tr>
                            <th className="px-4 py-2 text-left font-medium">Zone Name</th>
                            <th className="px-4 py-2 text-left font-medium">City</th>
                            <th className="px-4 py-2 text-left font-medium">State</th>
                            <th className="px-4 py-2 text-left font-medium">Area (km²)</th>
                            <th className="px-4 py-2 text-left font-medium">Status</th>
                            <th className="px-4 py-2 text-right font-medium">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                        {zones.map((zone, index) => (
                            <tr key={index} className="hover:bg-gray-50">
                                <td className="px-4 py-3">{highlightMatch(zone.ZONE_NAME, debouncedText)}</td>
                                <td className="px-4 py-3">{zone.CITY}</td>
                                <td className="px-4 py-3">{zone.STATE}</td>
                                <td className="px-4 py-3">{zone.AREA}</td>
                                <td className="px-4 py-3">
                                    <span
                                        className={`px-2 py-1 rounded text-xs font-medium ${zone.STATUS === 1
                                            ? 'bg-green-100 text-green-600'
                                            : zone.STATUS === 2
                                                ? 'bg-blue-100 text-blue-600'
                                                : 'bg-red-100 text-red-600'
                                            }`}
                                    >
                                        {zone.STATUS === 1
                                            ? 'Active'
                                            : zone.STATUS === 2
                                                ? 'Pending'
                                                : 'Inactive'}
                                    </span>
                                </td>
                                <td className="px-4 py-3 text-right">
                                    <button onClick={() => editForm(index, "update")} className="text-blue-600 hover:text-blue-800">
                                        <PencilIcon className="h-5 w-5 inline" />
                                    </button>
                                    <button onClick={() => deleteItem(index)} className="text-red-500 hover:text-red-700">
                                        <TrashIcon className="h-5 w-5 inline" />
                                    </button>
                                    <button
                                        className="text-gray-600 hover:text-blue-600"
                                        onClick={() => showDetails(zone)}
                                    >
                                        <EyeIcon className="h-5 w-5 inline" />
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}

export default ZonesList;

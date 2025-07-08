import { PencilIcon, TrashIcon } from "@heroicons/react/20/solid";


function ClusterList(props) {
    const { clusters, partitions, showDetails, editForm, deleteItem, highlightMatch,debouncedText } = props

    return (
        <div className="mt-6 space-y-6">
            {clusters?.length === 0 ? (
                <p className="text-gray-500 italic">No Cluster Available</p>
            ) : (
                clusters.map((cluster, index) => {
                    const clusterPartitions = partitions?.filter(part => part.FROM_CLUSTER === cluster._id);

                    return (
                        <div key={index} className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
                            {/* Cluster Header */}
                            <div className="bg-gradient-to-r from-orange-100 to-orange-50 px-5 py-4 flex justify-between items-center">
                                <div>
                                    <h3 className="text-lg font-semibold text-orange-900">
                                        {index + 1}. <span className="italic">{highlightMatch(cluster.CLUSTER_NAME, debouncedText)}</span>
                                    </h3>
                                    <div className="text-xs text-gray-600 space-x-4 mt-1">
                                        <span>City: <strong>{cluster.CITY}</strong></span>
                                        <span>State: <strong>{cluster.STATE}</strong></span>
                                        <span>Area: <strong>{cluster.AREA} km²</strong></span>
                                    </div>
                                </div>
                                <div className="flex gap-2">
                                    <button onClick={() => editForm(index)} title="Edit">
                                        <PencilIcon className="h-5 w-5 text-yellow-500 hover:text-yellow-700" />
                                    </button>
                                    <button onClick={() => deleteItem(cluster._id)} title="Delete">
                                        <TrashIcon className="h-5 w-5 text-red-500 hover:text-red-700" />
                                    </button>
                                </div>
                            </div>

                            {/* Partitions */}
                            <div className="p-5 pt-3 bg-white">
                                <div className="flex justify-between items-center mb-2">
                                    <h4 className="text-sm font-semibold text-gray-700">Partitions</h4>
                                    <button
                                        onClick={() => handlePartitionDrawClick(index)}
                                        className="text-sm text-green-600 hover:underline"
                                    >
                                        + Add Partition
                                    </button>
                                </div>

                                {clusterPartitions?.length > 0 ? (
                                    <div className="overflow-x-auto rounded-md border">
                                        <table className="w-full text-sm text-left border-collapse">
                                            <thead className="bg-gray-100 text-gray-600">
                                                <tr>
                                                    <th className="p-3">Name</th>
                                                    <th className="p-3">City</th>
                                                    <th className="p-3">State</th>
                                                    <th className="p-3">Area (km²)</th>
                                                    <th className="p-3">Actions</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {clusterPartitions.map((part, pIndex) => (
                                                    <tr key={pIndex} className="border-t hover:bg-gray-50">
                                                        <td className="p-3">{part.PARTITION_NAME}</td>
                                                        <td className="p-3">{part.CITY}</td>
                                                        <td className="p-3">{part.STATE}</td>
                                                        <td className="p-3">{part.AREA}</td>
                                                        <td className="p-3">
                                                            <div className="flex gap-2">
                                                                <button onClick={() => handlePartitionEdit(part._id)} title="Edit">
                                                                    <PencilIcon className="h-4 w-4 text-yellow-500 hover:text-yellow-700" />
                                                                </button>
                                                                <button onClick={() => handlePartitionDelete(part._id)} title="Delete">
                                                                    <TrashIcon className="h-4 w-4 text-red-500 hover:text-red-700" />
                                                                </button>
                                                            </div>
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                ) : (
                                    <p className="text-xs italic text-gray-400 mt-1">No partitions available.</p>
                                )}
                            </div>
                        </div>
                    );
                })
            )}
        </div>

    );
}

export default ClusterList;

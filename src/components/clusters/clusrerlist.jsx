// import { PencilIcon, TrashIcon } from "@heroicons/react/20/solid";
// import DetailsButton from "../common/detailsbutton";
// import { useState, useEffect } from "react";

// const cellClass = "whitespace-nowrap px-3 py-4 text-sm";

// function ClusterList(props) {
//     const { clusters, partitions, showDetails, editForm, deleteItem, highlightMatch, debouncedText, addPartForm } = props;

//     // Initialize open state for each cluster
//     const [openPartitions, setOpenPartitions] = useState([]);

//     useEffect(() => {
//         if (clusters?.length) {
//             setOpenPartitions(Array(clusters.length).fill(false));
//         }
//     }, [clusters]);

//     const togglePartitions = (index) => {
//         const updated = [...openPartitions];
//         updated[index] = !updated[index];
//         setOpenPartitions(updated);
//     };

//     const handlePartitionEdit = (id) => {
//         // your partition edit logic
//     };

//     const handlePartitionDelete = (id) => {
//         // your partition delete logic
//     };

//     const handlePartitionDrawClick = (index) => {
//         // your draw new partition logic
//     };

//     return (
//         <div className="space-y-4 mt-2">
//             {clusters?.length === 0 ? (
//                 <p className="text-gray-500 italic">No Cluster Available</p>
//             ) : (
//                 clusters.map((cluster, index) => {
//                     const clusterPartitions = partitions?.filter(part => part.FROM_CLUSTER === cluster._id);

//                     return (
//                         <div key={index} className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
//                             {/* Cluster Header */}
//                             <div className="bg-gradient-to-r from-orange-100 to-orange-50 px-5 py-2 items-center">
//                                 <div>
//                                     <div className="flex gap-2 justify-between items-center">
//                                         <h3 className="text-lg font-semibold text-orange-900">
//                                             {index + 1}. <span className="italic">{highlightMatch(cluster.CLUSTER_NAME, debouncedText)}</span>
//                                         </h3>
//                                         <div className="flex gap-2">
//                                             <button onClick={() => editForm(index, "update")} title="Edit">
//                                                 <PencilIcon className="h-5 w-5 text-yellow-500 hover:text-yellow-700" />
//                                             </button>
//                                             <button onClick={() => deleteItem(cluster._id)} title="Delete">
//                                                 <TrashIcon className="h-5 w-5 text-red-500 hover:text-red-700" />
//                                             </button>
//                                             <td className={`${cellClass} text-right font-medium`}>
//                                                 <DetailsButton onClick={() => showDetails(cluster)} color={"blue"}>Details</DetailsButton>
//                                             </td>
//                                         </div>
//                                     </div>
//                                     <div className="text-xs text-gray-600 space-x-4 mt-1">
//                                         <span>City: <strong>{cluster.CITY}</strong></span>
//                                         <span>State: <strong>{cluster.STATE}</strong></span>
//                                         <span>Area: <strong>{cluster.AREA} km²</strong></span>
//                                     </div>
//                                 </div>
//                             </div>

//                             {/* Partitions Toggle */}
//                             <div className="px-5 pt-3 pb-2 bg-white flex justify-between items-center">
//                                 <h4 className="text-sm font-semibold text-gray-700">Partitions</h4>
//                                 <div className="space-x-4">
//                                     <button
//                                         onClick={() => togglePartitions(index)}
//                                         className="text-sm text-blue-600 hover:underline"
//                                     >
//                                         {openPartitions[index] ? "Hide Partitions" : "Show Partitions"}
//                                     </button>
//                                     <button
//                                         onClick={addPartForm}
//                                         className="text-sm text-green-600 hover:underline"
//                                     >
//                                         + Add Partition
//                                     </button>
//                                 </div>
//                             </div>

//                             {/* Partitions Table */}
//                             {openPartitions[index] && (
//                                 <div className="px-5 pb-5 bg-white">
//                                     {clusterPartitions?.length > 0 ? (
//                                         <div className="overflow-x-auto rounded-md border">
//                                             <table className="w-full text-sm text-left border-collapse">
//                                                 <thead className="bg-gray-100 text-gray-600">
//                                                     <tr>
//                                                         <th className="p-3">Name</th>
//                                                         <th className="p-3">City</th>
//                                                         <th className="p-3">State</th>
//                                                         <th className="p-3">Area (km²)</th>
//                                                         <th className="p-3">Actions</th>
//                                                     </tr>
//                                                 </thead>
//                                                 <tbody>
//                                                     {clusterPartitions.map((part, pIndex) => (
//                                                         <tr key={pIndex} className="border-t hover:bg-gray-50">
//                                                             <td className="p-3">{part.PARTITION_NAME}</td>
//                                                             <td className="p-3">{part.CITY}</td>
//                                                             <td className="p-3">{part.STATE}</td>
//                                                             <td className="p-3">{part.AREA}</td>
//                                                             <td className="p-3">
//                                                                 <div className="flex gap-2">
//                                                                     <button onClick={() => handlePartitionEdit(part._id)} title="Edit">
//                                                                         <PencilIcon className="h-4 w-4 text-yellow-500 hover:text-yellow-700" />
//                                                                     </button>
//                                                                     <button onClick={() => handlePartitionDelete(part._id)} title="Delete">
//                                                                         <TrashIcon className="h-4 w-4 text-red-500 hover:text-red-700" />
//                                                                     </button>
//                                                                 </div>
//                                                             </td>
//                                                         </tr>
//                                                     ))}
//                                                 </tbody>
//                                             </table>
//                                         </div>
//                                     ) : (
//                                         <p className="text-xs italic text-gray-400 mt-1">No partitions available.</p>
//                                     )}
//                                 </div>
//                             )}
//                         </div>
//                     );
//                 })
//             )}
//         </div>
//     );
// }

// export default ClusterList;
// !--------------------------------------------------------------------


import { useState, useEffect } from "react";
import { FiEdit, FiEye, FiTrash2 } from "react-icons/fi";

const cellClass = "whitespace-nowrap px-3 py-4 text-sm";

function ClusterList({
  clusters = [],
  partitions = [],
  showDetails,
  editForm,
  deleteItem,
  handlePartitionEdit,
  handleDeletePartition,
  highlightMatch,
  debouncedText,
  addPartForm,
}) {
  const [openPartitions, setOpenPartitions] = useState([]);

  useEffect(() => {
    setOpenPartitions(clusters.map(() => false));
  }, [clusters]);

  const togglePartitions = (index) => {
    const updated = [...openPartitions];
    updated[index] = !updated[index];
    setOpenPartitions(updated);
  };

  return (
    <div className="space-y-4 mt-2">
      {clusters.length === 0 ? (
        <p className="text-gray-500 italic">No Clusters Available</p>
      ) : (
        clusters.map((cluster, index) => {
          const clusterPartitions = partitions.filter(
            (p) => p.FROM_CLUSTER === cluster._id
          );

          return (
            <div
              key={index}
              className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden"
            >
              <div className="bg-gradient-to-r from-orange-100 to-orange-50 px-5 py-2">
                <div className="flex justify-between items-center">
                  <h3 className="text-lg font-semibold text-orange-900">
                    {index + 1}.{" "}
                    <span className="italic">
                      {highlightMatch(cluster.CLUSTER_NAME, debouncedText)}
                    </span>
                  </h3>
                  <div className="flex items-center gap-4">
                    <button onClick={() => editForm(index)} title="Edit">
                      <FiEdit className="text-yellow-500 hover:text-yellow-700 w-5 h-5" />
                    </button>
                    <button onClick={() => deleteItem(cluster._id)} title="Delete">
                      <FiTrash2 className="text-red-500 hover:text-red-700 w-5 h-5" />
                    </button>
                    <button onClick={() => showDetails(cluster)} title="View">
                      <FiEye className="text-blue-500 hover:text-blue-700 w-5 h-5" />
                    </button>
                  </div>
                </div>
                <div className="text-xs text-gray-600 space-x-4 mt-1">
                  <span>
                    City: <strong>{cluster.CITY}</strong>
                  </span>
                  <span>
                    State: <strong>{cluster.STATE}</strong>
                  </span>
                  <span>
                    Area: <strong>{cluster.AREA} km²</strong>
                  </span>
                </div>
              </div>

              {/* Partition Header */}
              <div className="px-5 pt-3 pb-2 bg-white flex justify-between items-center">
                <h4 className="text-sm font-semibold text-gray-700">Partitions</h4>
                <div className="space-x-4">
                  <button
                    onClick={() => togglePartitions(index)}
                    className="text-sm text-blue-600 hover:underline"
                  >
                    {openPartitions[index] ? "Hide" : "Show"} Partitions
                  </button>
                  <button
                    onClick={() => addPartForm(cluster)}
                    className="text-sm text-green-600 hover:underline"
                  >
                    + Add Partition
                  </button>
                </div>
              </div>

              {/* Partition Table */}
              {openPartitions[index] && (
                <div className="px-5 pb-5 bg-white">
                  {clusterPartitions.length > 0 ? (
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
                                  <button
                                    onClick={() => handlePartitionEdit(part._id)}
                                    title="Edit"
                                  >
                                    <FiEdit className="h-4 w-4 text-yellow-500 hover:text-yellow-700" />
                                  </button>
                                  <button
                                    onClick={() => handleDeletePartition(part._id)}
                                    title="Delete"
                                  >
                                    <FiTrash2 className="h-4 w-4 text-red-500 hover:text-red-700" />
                                  </button>
                                  <button
                                    onClick={() => showDetails(part)}
                                    title="View"
                                  >
                                    <FiEye className="text-blue-500 hover:text-blue-700 w-5 h-5" />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  ) : (
                    <p className="text-xs italic text-gray-400 mt-1">
                      No partitions available.
                    </p>
                  )}
                </div>
              )}
            </div>
          );
        })
      )}
    </div>
  );
}

export default ClusterList;
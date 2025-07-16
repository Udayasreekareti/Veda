// import { Pencil, Trash2, Info } from "lucide-react"; // Icon imports
// function StatusBadge({ status }) {
//     const statusMap = {
//         1: { label: "Inactive", color: "bg-red-100 text-red-600" },
//         2: { label: "Active", color: "bg-green-100 text-green-700" },
//         3: { label: "Archived", color: "bg-gray-100 text-gray-500" },
//     };

//     const { label, color } = statusMap[status] || {
//         label: "Unknown",
//         color: "bg-yellow-100 text-yellow-600",
//     };

//     return (
//         <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${color}`}>
//             {label}
//         </span>
//     );
// }
// function TaskCard({ title, type, date, area, status, onEdit, onDelete, onView, highlightMatch, debouncedText }) {
//     return (
//         <div className="flex justify-between items-center p-4 bg-white rounded-xl shadow-md hover:shadow-lg transition border border-gray-200">
//             <div>
//                 <h3 className="text-base font-semibold text-gray-800 mb-1">{highlightMatch(title, debouncedText)}</h3>
//                 <p className="text-sm text-gray-500 mb-1">{type}</p>
//                 <p className="text-xs text-gray-400">Updated on {new Date(date).toLocaleDateString()}</p>
//             </div>

//             <div className="flex flex-col items-end justify-between space-y-2">
//                 <p className="text-sm font-semibold text-indigo-600">{area} sq. km</p>
//                 <StatusBadge status={status} />
//                 <div className="flex gap-2 mt-1">
//                     <button onClick={onView} className="p-1 hover:text-blue-600" title="Details">
//                         <Info size={16} />
//                     </button>
//                     <button onClick={onEdit} className="p-1 hover:text-green-600" title="Edit">
//                         <Pencil size={16} />
//                     </button>
//                     <button onClick={onDelete} className="p-1 hover:text-red-600" title="Delete">
//                         <Trash2 size={16} />
//                     </button>
//                 </div>
//             </div>
//         </div>
//     );
// }

// export default function ZonesList3(props) {
//     const { zones, showDetails, editForm, deleteItem, highlightMatch, debouncedText } = props
//     return (
//         <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
//             {zones.map((zone, index) => (
//                 <TaskCard
//                     key={zone._id}
//                     title={zone.ZONE_NAME}
//                     type={`${zone.CITY}, ${zone.STATE}`}
//                     date={zone.UPDATED_ON}
//                     area={zone.AREA}
//                     status={zone.STATUS}
//                     onEdit={() => editForm(index, "update")}
//                     onDelete={() => deleteItem(index)}
//                     onView={() => showDetails(zone)}
//                     highlightMatch={highlightMatch}
//                     debouncedText={debouncedText}
//                 />
//             ))}
//         </div>
//     );
// }
// !-------------------------------------------------------------------------------------------------

import { FiEdit, FiEye, FiTrash2 } from "react-icons/fi";

function StatusBadge({ status }) {
  const map = { 1: ["Inactive", "bg-red-100 text-red-600"], 2: ["Active", "bg-green-100 text-green-700"], 3: ["Archived", "bg-gray-100 text-gray-500"] };
  const [label, color] = map[status] || ["Unknown", "bg-yellow-100 text-yellow-600"];
  return <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${color}`}>{label}</span>;
}

function TaskCard({ title, type, date, area, status, onEdit, onDelete, onView, highlightMatch, debouncedText }) {
  return (
    <div className="bg-white border border-gray-200 rounded-xl shadow-sm">
      <div className="bg-gradient-to-r from-orange-100 to-orange-50 px-5 py-3">
        <div className="flex justify-between">
          <h3 className="text-base font-semibold text-orange-900">{highlightMatch(title, debouncedText)}</h3>
          <div className="flex gap-3">
            <button onClick={onEdit}><FiEdit className="h-5 w-5 text-yellow-500 hover:text-yellow-700" /></button>
            <button onClick={onDelete}><FiTrash2 className="h-5 w-5 text-red-500 hover:text-red-700" /></button>
            <button onClick={onView}><FiEye className="h-5 w-5 text-blue-500 hover:text-blue-700" /></button>
          </div>
        </div>
        <div className="text-xs text-gray-600 mt-1 space-x-4">
          <span>Location: <strong>{type}</strong></span>
          <span>Area: <strong>{area} km²</strong></span>
          <span>Status: <StatusBadge status={status} /></span>
        </div>
      </div>
      <div className="px-5 py-2 text-xs text-gray-400 bg-white border-t border-gray-100">Last updated on {new Date(date).toLocaleDateString()}</div>
    </div>
  );
}

export default function ZonesList3({ zones, showDetails, editForm, deleteItem, highlightMatch, debouncedText }) {
  return zones.length === 0 ? <p className="text-gray-500 italic">No Zones Available</p> : (
    <div className="space-y-4 mt-2">
      {zones.map((zone, i) => (
        <TaskCard
          key={zone._id}
          title={zone.ZONE_NAME}
          type={`${zone.CITY}, ${zone.STATE}`}
          date={zone.UPDATED_ON}
          area={zone.AREA}
          status={zone.STATUS}
          onEdit={() => editForm(i, "update")}
          onDelete={() => deleteItem(i)}
          onView={() => showDetails(zone)}
          highlightMatch={highlightMatch}
          debouncedText={debouncedText}
        />
      ))}
    </div>
  );
}

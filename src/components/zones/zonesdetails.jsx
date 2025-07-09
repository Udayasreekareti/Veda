
export default function datasDetails(props) {
    const { data } = props
    return (
        <div className="bg-white w-full max-w-2xl rounded-xl p-6 shadow-xl space-y-4 relative">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                <div>
                    <p className="text-gray-500">City:</p>
                    <p className="font-medium">{data.CITY}</p>
                </div>
                <div>
                    <p className="text-gray-500">State:</p>
                    <p className="font-medium">{data.STATE}</p>
                </div>
                <div>
                    <p className="text-gray-500">Area:</p>
                    <p className="font-medium">{data.AREA} km²</p>
                </div>
                <div>
                    <p className="text-gray-500">Type:</p>
                    <p className="font-medium">{data.data_TYPE}</p>
                </div>
                <div>
                    <p className="text-gray-500">Created On:</p>
                    <p className="font-medium">{new Date(data.CREATED_ON).toLocaleString()}</p>
                </div>
                <div>
                    <p className="text-gray-500">Updated On:</p>
                    <p className="font-medium">{new Date(data.UPDATED_ON).toLocaleString()}</p>
                </div>
            </div>

            <div>
                <p className="mt-4 text-gray-500 mb-1">Coordinates:</p>
                <div className="max-h-40 overflow-y-auto bg-gray-50 p-2 rounded border text-xs">
                    {data.GEOMETRY.coordinates[0].map((coord, index) => (
                        <p key={index}>[{coord[0]}, {coord[1]}]</p>
                    ))}
                </div>
            </div>
        </div>
    )
}

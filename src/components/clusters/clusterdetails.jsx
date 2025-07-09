
export default function ClusterDetails(props) {
    const { data } = props
    return (
        <div className="w-full overflow-hidden bg-white sm:rounded-lg">
            <div className="mx-auto grid max-w-2xl grid-cols-1 grid-rows-1 items-start gap-x-8 gap-y-8 lg:mx-0 lg:max-w-none lg:grid-cols-1 pl-4 sm:pl-0 border border-gary-900/5 rounded">
                <div className="sm:mx-0 sm:rounded-lg sm:px-8 sm:pb-14 lg:col-span-2 lg:row-span-2 lg:row-end-2 py-5 pr-5">
                    <div className="flex flex-col sm:flex-row justify-between">
                        <div className="sm:w-[80%]">
                            <h2 className="text-xl font-semibold leading-6 text-gray-900 pb-6">Basic Details</h2>
                            <dl className="grid grid-cols-1 gap-x-4 gap-y-4 sm:grid-cols-2">
                                <div className="sm:col-span-1">
                                    <dt className="text-sm font-bold text-gray-500">Name</dt>
                                    <dd className="mt-1 text-sm text-gray-900">{data?.CLUSTER_NAME || "Not Available"}</dd>
                                </div>
                                <div className="sm:col-span-1">
                                    <dt className="text-sm font-bold text-gray-500">Area</dt>
                                    <dd className="mt-1 text-sm text-gray-900">{data?.AREA || "Not Available"}</dd>
                                </div>
                                <div className="sm:col-span-1">
                                    <dt className="text-sm font-bold text-gray-500">City</dt>
                                    <dd className="mt-1 text-sm text-gray-900">{data?.CITY}</dd>
                                </div>
                                <div className="sm:col-span-1">
                                    <dt className="text-sm font-bold text-gray-500">State</dt>
                                    <dd className="mt-1 text-sm text-gray-900">{data?.STATE}</dd>
                                </div>
                            </dl>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}

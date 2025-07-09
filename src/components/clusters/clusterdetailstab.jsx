import { ArrowLeftIcon } from "@heroicons/react/20/solid"
import { useState } from "react";
import ButtonTab from "../common/buttontab";
import ClusterDetails from "./clusterdetails";

const tabs = [
    { name: 'Details', target: 'details', current: true }
]
export default function ClusterDetailsTab(props) {
    const { data, cancel, editForm } = props;

    const onTabClick = (item) => {
        setScreen(item);
    }

    const [screen, setScreen] = useState("details");


    return (
        <div className="py-8 px-5 sm:px-12">
            <div className="flex gap-5 place-items-center mb-3 font-semibold">
                <ArrowLeftIcon className="h-8 hover:cursor-pointer fill-red-600" onClick={cancel} />
                <span className="font-bold text-2xl">Cluster - {data?.CLUSTER_NAME}</span>
            </div>
            <ButtonTab
                style={'sm:block mb-5 sm:pl-12 pt-6'}
                onTabClick={onTabClick}
                tabs={tabs}
                screen={screen}
            />
            <div className="sm:px-12">
                {screen === "details" && data ? (
                    <ClusterDetails
                        data={data}
                        editForm={editForm}
                    />
                ) : null}
            </div>
        </div>
    )
}

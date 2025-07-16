// import { ArrowLeftIcon } from "@heroicons/react/20/solid"
// import { useState } from "react";
// import ButtonTab from "../common/buttontab";
// import ClusterDetails from "./clusterdetails";

// const tabs = [
//     { name: 'Details', target: 'details', current: true }
// ]
// export default function ClusterDetailsTab(props) {
//     const { data, cancel, editForm } = props;

//     const onTabClick = (item) => {
//         setScreen(item);
//     }

//     const [screen, setScreen] = useState("details");


//     return (
//         <div className="py-8 px-5 sm:px-12">
//             <div className="flex gap-5 place-items-center mb-3 font-semibold">
//                 <ArrowLeftIcon className="h-8 hover:cursor-pointer fill-red-600" onClick={cancel} />
//                 <span className="font-bold text-2xl">Cluster - {data?.CLUSTER_NAME}</span>
//             </div>
//             <ButtonTab
//                 style={'sm:block mb-5 pt-6'}
//                 onTabClick={onTabClick}
//                 tabs={tabs}
//                 screen={screen}
//             />
//             {screen === "details" && data ? (
//                 <ClusterDetails
//                     data={data}
//                     editForm={editForm}
//                 />
//             ) : null}
//         </div>
//     )
// }
// !--------------------------------------------------------------------------

import { ArrowLeftIcon } from "@heroicons/react/20/solid";
import { useState } from "react";
import ButtonTab from "../common/buttontab";
import ClusterDetails from "./clusterdetails";

const tabs = [
  { name: "Details", target: "details", current: true }
];

export default function ClusterDetailsTab(props) {
  const { data, cancel, editForm, partitions = [], clusters = [] } = props;
  const [screen, setScreen] = useState("details");

  const onTabClick = (item) => {
    setScreen(item);
  };

  const titleName = data?.CLUSTER_NAME || data?.PARTITION_NAME || "Details";

  return (
    <div className="py-3 px-4">
      <div className="flex items-center gap-4 mb-4">
        <ArrowLeftIcon
          className="h-8 w-8 text-red-600 cursor-pointer"
          onClick={cancel}
        />
        <h2 className="text-2xl font-bold text-gray-800">{titleName}</h2>
      </div>

      <ButtonTab
        style="sm:block mb-5"
        onTabClick={onTabClick}
        tabs={tabs}
        screen={screen}
      />

      <div>
        {screen === "details" && data && (
          <ClusterDetails
            data={data}
            editForm={editForm}
            clusters={clusters}
            partitions={partitions}
          />
        )}
      </div>
    </div>
  );
}

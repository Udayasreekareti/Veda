// import { FaChartBar, FaPrayingHands, FaUserFriends, FaSitemap, FaMapMarkedAlt } from "react-icons/fa";
// import { Link, useLocation } from "react-router-dom";
// import RootContext from "../config/rootcontext";
// import { useContext } from "react";

// const sidebarItems = [
//   { icon: <FaChartBar />, label: "Dashboard", link: "/" },
//   { icon: <FaChartBar />, label: "Dashboard1", link: "/dashboard1" },
//   { icon: <FaChartBar />, label: "Dashboard2", link: "/dashboard2" },
//   { icon: <FaPrayingHands />, label: "Pooja Items", link: "/pooja-items" },
//   { icon: <FaUserFriends />, label: "Staff", link: "/staff" },
//   { icon: <FaSitemap />, label: "Clusters", link: "/clusters" },
//   { icon: <FaMapMarkedAlt />, label: "Zones", link: "/zones" },
// ];

// export const Sidebar = () => {
//   const location = useLocation();
//   const { sidebarOpen, setSidebarOpen } = useContext(RootContext);

//   return (
//     <div
//       onMouseEnter={() => setSidebarOpen(true)}
//       onMouseLeave={() => setSidebarOpen(false)}
//       className={`h-screen fixed top-16 left-0 bg-[#FFF7E8] transition-all duration-300 overflow-hidden shadow-md z-50 ${sidebarOpen ? "w-42" : "w-16"
//         }`}
//     >
//       <div className="p-4 space-y-4">
//         {sidebarItems.map((item, idx) => {
//           const isActive = location.pathname === item.link;
//           return (
//             <Link key={idx} to={item.link} className="flex items-center gap-3 text-sm">
//               <div
//                 className={`flex items-center gap-3 ${isActive ? "text-green-500 bg-indigo-200 px-2 py-1 rounded-md font-bold" : "text-yellow-400 rounded-md hover:text-black px-2 py-1"
//                   }`}
//               >
//                 {item.icon}
//                 <span className={`${sidebarOpen ? "inline" : "hidden"}`}>{item.label}</span>
//               </div>
//             </Link>
//           );
//         })}
//       </div>
//     </div>
//   );
// };
// !--------------------------------------------------------------------------

import {
  FaChartBar,
  FaPrayingHands,
  FaUserFriends,
  FaSitemap,
  FaMapMarkedAlt,
  FaTimes,
} from "react-icons/fa";
import { Link, useLocation } from "react-router-dom";
import RootContext from "../config/rootcontext";
import { useContext, useEffect, useState } from "react";

const sidebarItems = [
  { icon: <FaChartBar />, label: "Dashboard", link: "/" },
  { icon: <FaChartBar />, label: "Dashboard1", link: "/dashboard1" },
  { icon: <FaChartBar />, label: "Dashboard2", link: "/dashboard2" },
  { icon: <FaPrayingHands />, label: "Pooja Items", link: "/pooja-items" },
  { icon: <FaUserFriends />, label: "Staff", link: "/staff" },
  { icon: <FaSitemap />, label: "Clusters", link: "/clusters" },
  { icon: <FaMapMarkedAlt />, label: "Zones", link: "/zones" },
];

export const Sidebar = () => {
  const location = useLocation();
  const { sidebarOpen, setSidebarOpen } = useContext(RootContext);
  const [isHovered, setIsHovered] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 640);
    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  const sidebarWidth = isMobile
    ? "w-64"
    : isHovered
    ? "w-44"
    : "w-16";

  const showLabel = isMobile || isHovered;

  useEffect(() => {
  if (!isMobile) {
    setSidebarOpen(isHovered);
  }
}, [isHovered]);


  return (
    <div
      className={`bg-[#FFF7E8] h-full shadow-md z-40 transition-all duration-300 ease-in-out
        ${sidebarWidth} 
        ${isMobile
  ? `${sidebarOpen ? 'fixed top-0 left-0 h-screen' : 'hidden'}`
  : 'fixed top-16 left-0 h-[calc(100vh-4rem)]'}

      `}
      onMouseEnter={() => !isMobile && setIsHovered(true)}
      onMouseLeave={() => !isMobile && setIsHovered(false)}
    >
      {/* Mobile close button */}
      {isMobile && (
        <div className="flex justify-end p-3">
          <button onClick={() => setSidebarOpen(false)}>
            <FaTimes className="text-gray-600 text-xl" />
          </button>
        </div>
      )}

      <div className="p-3 space-y-4">
        {sidebarItems.map((item, idx) => {
          const isActive = location.pathname === item.link;
          return (
            <Link
              key={idx}
              to={item.link}
              onClick={() => isMobile && setSidebarOpen(false)}
              className={`flex items-center gap-3 px-2 py-2 rounded-md transition-all duration-150
                ${isActive ? "bg-indigo-100 text-green-600 font-semibold" : "text-yellow-500 hover:text-black"}
              `}
            >
              <div className="text-lg">{item.icon}</div>
              <span
                className={`whitespace-nowrap transition-opacity duration-200 ${
                  showLabel ? "opacity-100 inline" : "opacity-0 hidden"
                }`}
              >
                {item.label}
              </span>
            </Link>
          );
        })}
      </div>
    </div>
  );
};

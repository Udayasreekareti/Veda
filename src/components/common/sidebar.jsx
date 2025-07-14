import { FaChartBar, FaPrayingHands, FaUserFriends, FaSitemap, FaMapMarkedAlt } from "react-icons/fa";
import { Link, useLocation } from "react-router-dom";
import RootContext from "../config/rootcontext";
import { useContext } from "react";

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

  return (
    <div
      onMouseEnter={() => setSidebarOpen(true)}
      onMouseLeave={() => setSidebarOpen(false)}
      className={`h-screen fixed top-16 left-0 bg-[#FFF7E8] transition-all duration-300 overflow-hidden shadow-md z-50 ${sidebarOpen ? "w-42" : "w-16"
        }`}
    >
      <div className="p-4 space-y-4">
        {sidebarItems.map((item, idx) => {
          const isActive = location.pathname === item.link;
          return (
            <Link key={idx} to={item.link} className="flex items-center gap-3 text-sm">
              <div
                className={`flex items-center gap-3 ${isActive ? "text-green-500 bg-indigo-200 px-2 py-1 rounded-md font-bold" : "text-yellow-400 rounded-md hover:text-black px-2 py-1"
                  }`}
              >
                {item.icon}
                <span className={`${sidebarOpen ? "inline" : "hidden"}`}>{item.label}</span>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
};

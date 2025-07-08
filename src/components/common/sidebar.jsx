import { FaChartBar, FaPrayingHands, FaUserFriends, FaSitemap, FaMapMarkedAlt } from "react-icons/fa";
import { Link, useLocation } from "react-router-dom";

const sidebarItems = [
  { icon: <FaChartBar />, label: "Dashboard", link: "/" },
  { icon: <FaPrayingHands />, label: "Pooja Items", link: "/pooja-items" },
  { icon: <FaUserFriends />, label: "Staff", link: "/staff" },
  { icon: <FaSitemap />, label: "Clusters", link: "/clusters" },      // changed from "/reports"
  { icon: <FaMapMarkedAlt />, label: "Zones", link: "/zones" },       // changed from "/reports"
];

export const Sidebar = () => {
  const location = useLocation();

  return (
    <div className="group fixed top-16 left-0 h-screen bg-[#FFF7E8] shadow-md z-[999999] transition-all duration-300 w-16 hover:w-48 overflow-hidden z-20">
      <div className="space-y-6 text-sm font-medium p-6">
        {sidebarItems.map((item, idx) => {
          const isActive = location.pathname === item.link;

          return (
            <Link to={item.link} className="flex items-center gap-2">
              <div
                key={idx}
                className={`flex items-center gap-3 cursor-pointer ${isActive ? "text-orange-500" : "text-gray-600 hover:text-orange-300"
                  }`}
              >
                {item.icon}
                <span className="hidden group-hover:inline">{item.label}</span>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
};

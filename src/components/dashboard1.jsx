// EnhancedMinimalDashboard.jsx
import React, { useEffect, useState } from "react";
import {
    FaUsers, FaMoneyBillWave, FaPrayingHands, FaBell, FaMoon, FaSun
} from "react-icons/fa";
import {
    BarChart, Bar, XAxis, Tooltip, ResponsiveContainer,
    Line,
    LineChart
} from "recharts";
import clsx from "clsx";

const kpis = [
    { title: "Donations", value: "₹1.2L", icon: <FaMoneyBillWave className="text-green-500" /> },
    { title: "Poojas", value: 22, icon: <FaPrayingHands className="text-purple-500" /> },
    { title: "Visitors", value: 874, icon: <FaUsers className="text-blue-500" /> },
    { title: "Alerts", value: 4, icon: <FaBell className="text-red-500" /> },
];

const dualData = [
    { name: "Mon", donations: 12000, visitors: 180 },
    { name: "Tue", donations: 18000, visitors: 220 },
    { name: "Wed", donations: 22000, visitors: 200 },
    { name: "Thu", donations: 15000, visitors: 160 },
    { name: "Fri", donations: 28000, visitors: 240 },
];

export default function Dashboard1() {
    const [dark, setDark] = useState(false);
    const [activityFeed, setActivityFeed] = useState([
        "🪔 3 New Poojas booked",
        "💸 ₹5,000 donated by Krishna R.",
        "📦 Incense sticks restocked",
        "👤 New staff joined: Swami V.",
    ]);

    // Simulate real-time updates
    useEffect(() => {
        const interval = setInterval(() => {
            const items = [
                "🧹 Cleaning team scheduled at 4 PM",
                "📢 Temple speaker system updated",
                "🙏 Online booking received for Satyanarayan Pooja",
                "🌼 Flowers delivered for evening decoration",
            ];
            const random = items[Math.floor(Math.random() * items.length)];
            setActivityFeed(prev => [random, ...prev.slice(0, 4)]);
        }, 8000);
        return () => clearInterval(interval);
    }, []);

    return (
        <div className={clsx("min-h-screen ml-16", dark ? "bg-gray-900 text-white" : "bg-gray-100 text-gray-800")}>
            {/* Navbar */}
            <header className={clsx("px-6 py-4 shadow flex justify-between items-center", dark ? "bg-gray-800" : "bg-white")}>
                <h1 className="text-xl font-bold">Temple Overview</h1>
                <div className="flex items-center gap-4">
                    <button
                        onClick={() => setDark(!dark)}
                        className="text-xl focus:outline-none"
                        title="Toggle Dark Mode"
                    >
                        {dark ? <FaSun className="text-yellow-400" /> : <FaMoon className="text-gray-600" />}
                    </button>
                    <div className="w-10 h-10 bg-purple-600 rounded-full flex items-center justify-center text-white">A</div>
                </div>
            </header>

            {/* Dashboard Body */}
            <div className="p-6 grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Main Section */}
                <div className="lg:col-span-2 space-y-6">
                    {/* KPI Cards */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6">
                        {kpis.map((item, i) => (
                            <div key={i} className={clsx("p-5 rounded-xl shadow flex items-center gap-4", dark ? "bg-gray-800" : "bg-white")}>
                                <div className="text-3xl">{item.icon}</div>
                                <div>
                                    <div className="text-lg font-bold">{item.value}</div>
                                    <div className="text-sm text-gray-500 dark:text-gray-400">{item.title}</div>
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* Bar Chart */}
                    {/* <div className={clsx("p-6 rounded-xl shadow", dark ? "bg-gray-800" : "bg-white")}>
            <h2 className="text-lg font-semibold mb-4">Weekly Donations</h2>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={donationData}>
                <XAxis dataKey="name" stroke={dark ? "#cbd5e1" : "#374151"} />
                <Tooltip />
                <Bar dataKey="amount" fill="#8B5CF6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div> */}
                    {/* Line Chart with Filled Area */}
                    <div className={clsx("p-6 rounded-xl shadow", dark ? "bg-gray-800" : "bg-white")}>
                        <h2 className="text-lg font-semibold mb-4">Weekly Donations Trend</h2>
                        <ResponsiveContainer width="100%" height={300}>
                            <LineChart data={dualData}>
                                <XAxis dataKey="name" stroke={dark ? "#cbd5e1" : "#374151"} />
                                <Tooltip />
                                <Line
                                    type="monotone"
                                    dataKey="donations"
                                    stroke="#8B5CF6"
                                    strokeWidth={3}
                                    dot={{ r: 4 }}
                                />
                                <Line
                                    type="monotone"
                                    dataKey="visitors"
                                    stroke="#10B981"
                                    strokeWidth={3}
                                    dot={{ r: 4 }}
                                />
                            </LineChart>
                        </ResponsiveContainer>

                    </div>

                </div>

                {/* Timeline Feed */}
                <div className={clsx("p-6 rounded-xl shadow space-y-6", dark ? "bg-gray-800" : "bg-white")}>
                    <h2 className="text-lg font-semibold">Live Activity Timeline</h2>
                    <ol className="relative border-l-2 border-purple-400 dark:border-purple-600 pl-4 space-y-6">
                        {activityFeed.map((event, index) => (
                            <li key={index} className="ml-2 flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                    <div className="absolute w-3 h-3 bg-purple-500 rounded-full left-[-7px] top-1.5 border-2 border-white dark:border-gray-800"></div>
                                    <p className="text-sm">{event}</p>
                                </div>

                                {/* Only show LIVE chip for the most recent event */}
                                {index === 0 && (
                                    <span className="text-[10px] font-bold bg-red-500 text-white px-1.5 py-0.5 rounded-full animate-pulse">
                                        LIVE
                                    </span>
                                )}
                            </li>
                        ))}
                    </ol>

                </div>
            </div>
            {/* Additional Panels */}
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 mt-6 p-6">

                {/* 🧾 Past Orders */}
                <div className={clsx("p-6 rounded-xl shadow", dark ? "bg-gray-800" : "bg-white")}>
                    <h2 className="text-lg font-semibold mb-4">🧾 Past Orders</h2>
                    <ul className="space-y-3 text-sm">
                        <li className="border-l-4 pl-4 border-green-400">Order #1023 - 5x Agarbatti Packs - ₹350</li>
                        <li className="border-l-4 pl-4 border-green-400">Order #1022 - 2x Coconut Offerings - ₹120</li>
                        <li className="border-l-4 pl-4 border-green-400">Order #1021 - 3x Oil Lamps - ₹210</li>
                    </ul>
                </div>

                {/* ✅ Task List */}
                <div className={clsx("p-6 rounded-xl shadow", dark ? "bg-gray-800" : "bg-white")}>
                    <h2 className="text-lg font-semibold mb-4">✅ Tasks To Do</h2>
                    <ul className="space-y-3 text-sm">
                        <li className="flex items-start gap-2">
                            <input type="checkbox" className="mt-1" />
                            <span>Call supplier for fresh flowers</span>
                        </li>
                        <li className="flex items-start gap-2">
                            <input type="checkbox" className="mt-1" />
                            <span>Prepare pooja hall for evening ceremony</span>
                        </li>
                        <li className="flex items-start gap-2">
                            <input type="checkbox" className="mt-1" />
                            <span>Confirm volunteer attendance</span>
                        </li>
                    </ul>
                </div>

                {/* 📅 Upcoming Schedule */}
                <div className={clsx("p-6 rounded-xl shadow", dark ? "bg-gray-800" : "bg-white")}>
                    <h2 className="text-lg font-semibold mb-4">📅 Upcoming Schedule</h2>
                    <ul className="space-y-3 text-sm">
                        <li className="flex justify-between">
                            <span>08:00 AM</span><span>Morning Aarti</span>
                        </li>
                        <li className="flex justify-between">
                            <span>10:30 AM</span><span>Satyanarayan Pooja</span>
                        </li>
                        <li className="flex justify-between">
                            <span>4:00 PM</span><span>Bhajan Group Arrival</span>
                        </li>
                    </ul>
                </div>
            </div>
        </div>
    );
}

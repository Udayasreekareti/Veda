// TempleDashboard.jsx
import React, { useContext, useEffect, useRef, useState } from "react";
import {
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, PieChart, Pie, Cell, Legend,
    ResponsiveContainer,
    LineChart,
    Line,
} from "recharts";
import { FaPrayingHands, FaUserTie, FaFileAlt, FaBell, FaBoxes } from "react-icons/fa";
import { ArrowTrendingUpIcon, ArrowTrendingDownIcon, CalendarIcon, ChevronDownIcon, PlusIcon } from "@heroicons/react/24/solid";
import RootContext from "../components/config/rootcontext";
import { contextObject } from "../components/config/contextobject";

const TempleDashboard = () => {
    const { rootContext, setRootContext } = useContext(RootContext);
    const stats = [
        {
            title: "Total Poojas",
            value: "120",
            change: (
                <span className="flex items-center gap-1 bg-green-100 px-2 py-0.5 rounded-md">
                    <ArrowTrendingUpIcon className="w-3 h-3 text-green-600" />
                    <span className="text-xs text-green-700">10%</span>
                </span>
            ),
            bgColor: "bg-yellow-100",
        },
        {
            title: "Total Donations",
            value: "₹12,500",
            change: (
                <span className="flex items-center gap-1 bg-red-100 px-2 py-0.5 rounded-md">
                    <ArrowTrendingDownIcon className="w-3 h-3 text-red-500" />
                    <span className="text-xs text-red-600">2%</span>
                </span>
            ),
            bgColor: "bg-white",
        },
        {
            title: "Prasadam Served",
            value: "236",
            change: (
                <span className="flex items-center gap-1 bg-green-100 px-2 py-0.5 rounded-md">
                    <ArrowTrendingUpIcon className="w-3 h-3 text-green-600" />
                    <span className="text-xs text-green-700">8%</span>
                </span>
            ),
            bgColor: "bg-white",
        },
        {
            title: "Volunteer Count",
            value: "48",
            change: (
                <span className="flex items-center gap-1 bg-red-100 px-2 py-0.5 rounded-md">
                    <ArrowTrendingDownIcon className="w-3 h-3 text-red-500" />
                    <span className="text-xs text-red-600">3%</span>
                </span>
            ),
            bgColor: "bg-white",
        },
    ];
    const barData = [
        { date: "01 Jul", Poojas: 25, Donations: 12 },
        { date: "02 Jul", Poojas: 32, Donations: 15 },
        { date: "03 Jul", Poojas: 29, Donations: 10 },
        { date: "04 Jul", Poojas: 34, Donations: 18 },
        { date: "05 Jul", Poojas: 40, Donations: 22 },
    ];
    const data = [
        { name: "Jan", Donations: 4000, Poojas: 2400 },
        { name: "Feb", Donations: 3000, Poojas: 1398 },
        { name: "Mar", Donations: 2000, Poojas: 9800 },
        { name: "Apr", Donations: 2780, Poojas: 3908 },
        { name: "May", Donations: 1890, Poojas: 4800 },
        { name: "Jun", Donations: 2390, Poojas: 3800 },
        { name: "Jul", Donations: 3490, Poojas: 4300 },
        { name: "Aug", Donations: 2000, Poojas: 2400 },
        { name: "Sep", Donations: 3000, Poojas: 1398 },
        { name: "Oct", Donations: 2000, Poojas: 9800 },
        { name: "Nov", Donations: 2780, Poojas: 3908 },
        { name: "Dec", Donations: 1890, Poojas: 4800 },
    ];
    const pieData = [
        { name: "Archana", value: 90 },
        { name: "Abhishekam", value: 70 },
        { name: "Homam", value: 50 },
        { name: "Vahana Seva", value: 40 },
    ];

    const resourceData = [
        { name: "Flowers", value: 120 },
        { name: "Fruits", value: 90 },
        { name: "Oil", value: 80 },
        { name: "Camphor", value: 60 },
    ];

    const tasks = [
        { percent: 40, title: "Prepare Garlands", stage: "Morning Rituals", date: "Jul 5, 2025" },
        { percent: 60, title: "Clean Sanctum", stage: "Maintenance", date: "Jul 5, 2025" },
        { percent: 30, title: "Prepare Prasadam", stage: "Offering", date: "Jul 5, 2025" },
        { percent: 50, title: "Purohit Assignment", stage: "Service", date: "Jul 5, 2025" },
    ];

    const events = [
        {
            title: "Kalyanotsavam",
            icon: <FaPrayingHands className="text-xl text-indigo-600" />,
            tags: ["Special", "Evening"],
            salary: "5:00 PM - 7:00 PM",
            applicants: 150,
        },
        {
            title: "Chandi Homam",
            icon: <FaUserTie className="text-xl text-green-500" />,
            tags: ["Morning", "Fire Ritual"],
            salary: "7:00 AM - 9:00 AM",
            applicants: 80,
        },
        {
            title: "Lakshmi Puja",
            icon: <FaFileAlt className="text-xl text-yellow-500" />,
            tags: ["Evening", "Wealth"],
            salary: "6:00 PM - 7:30 PM",
            applicants: 60,
        },
        {
            title: "Sahasranama Archana",
            icon: <FaBell className="text-xl text-purple-500" />,
            tags: ["Morning", "Daily"],
            salary: "8:00 AM - 8:30 AM",
            applicants: 120,
        },
    ];

    const schedule = [
        { time: "5:00 AM", title: "Suprabhatam", dept: "Opening", color: "bg-lime-200 text-lime-900" },
        { time: "6:30 AM", title: "Abhishekam", dept: "Main Deity", color: "bg-lime-100 text-lime-800" },
        { time: "12:00 PM", title: "Maha Harathi", dept: "Mid-day Ritual", color: "bg-indigo-100 text-indigo-800" },
        { time: "7:00 PM", title: "Ekantha Seva", dept: "Closing", color: "bg-indigo-200 text-indigo-900" },
    ];

    const COLORS = ["#a5f3fc", "#86efac", "#fde68a", "#fcd34d"];

    function EventCard({ job }) {
        return (
            <div className="p-3 sm:p-2 lg:p-5 border border-gray-100 rounded-xl shadow-md space-y-3 w-full max-w-md sm:max-w-none">
                {/* Title and Icon */}
                <div className="flex items-center gap-2">
                    {job.icon}
                    <h2 className="text-sm sm:text-base font-semibold text-gray-800">{job.title}</h2>
                </div>

                {/* Tags */}
                <div className="flex gap-2">
                    {job.tags.map((tag, index) => (
                        <span
                            key={index}
                            className="bg-gray-100 text-gray-600 text-[10px] sm:text-[11px] px-2 py-1 rounded-full"
                        >
                            {tag}
                        </span>
                    ))}
                </div>

                {/* Salary and Applicants */}
                <div className="flex sm:justify-between sm:items-center gap-1 sm:gap-0">
                    <p className="text-xs sm:text-sm font-semibold text-gray-900">{job.salary}</p>
                    <p className="text-xs sm:text-sm text-gray-500">{job.applicants} Attendees</p>
                </div>
            </div>
        );
    }

    return (
        <div className="text-gray-800 font-sans px-4 sm:px-6 lg:pl-16 py-6 space-y-8 mt-16 ml-4">
            {/* Main Section */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Left Section */}
                <div className="lg:col-span-2 space-y-6">
                    {/* Stats */}
                    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
                        {stats.map((item, index) => (
                            <div key={index} className={`${item.bgColor} px-4 py-3 rounded-xl shadow`}>
                                <div className="flex justify-between items-center">
                                    <p className="text-sm text-gray-600">{item.title}</p>
                                    <p className="text-sm text-gray-600 mb-2 cursor-pointer font-semibold">...</p>
                                </div>
                                <div className="flex mt-2 justify-between items-center">
                                    <h2 className="text-2xl font-bold">{item.value}</h2>
                                    <p className={`${item.changeColor} text-xs mt-1`}>{item.change}</p>
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* Charts */}
                    <div className="flex flex-col lg:flex-row gap-6">
                        <div className="bg-white p-4 shadow rounded-xl w-full lg:w-1/2">
                            <div className="flex justify-between items-center mb-4">
                                <h3 className="text-lg font-semibold">Daily Poojas & Donations</h3>
                                <button className="w-24 h-7 bg-gray-200 text-gray-500 px-2 rounded flex items-center justify-between text-xs">
                                    <CalendarIcon className="w-4 h-4" />
                                    <span className="font-semibold">1–5 Jul</span>
                                    <ChevronDownIcon className="w-4 h-4" />
                                </button>
                            </div>
                            {/* <div className="w-full h-64">
                                <ResponsiveContainer width="100%" height="100%">
                                    <LineChart data={data}>
                                        <CartesianGrid stroke="none" strokeDasharray="4 4" />
                                        <XAxis dataKey="name" />
                                        <YAxis />
                                        <Tooltip />
                                        <Line type="monotone" dataKey="Donations" stroke="#8884d8" strokeWidth={2} />
                                        <Line type="monotone" dataKey="Poojas" stroke="#FFB74D" strokeWidth={2} />
                                    </LineChart>
                                </ResponsiveContainer>
                            </div> */}
                            <div className="w-full h-64 p-4 bg-white rounded-xl shadow-md">
                                <ResponsiveContainer width="100%" height="100%">
                                    <BarChart data={data}>
                                        <CartesianGrid stroke="none" strokeDasharray="4 4" />
                                        <XAxis dataKey="name" />
                                        <YAxis />
                                        <Tooltip />
                                        <Bar dataKey="Donations" fill="#8884d8" radius={[4, 4, 0, 0]} />
                                        <Bar dataKey="Poojas" fill="#FFB74D" radius={[4, 4, 0, 0]} />
                                    </BarChart>
                                </ResponsiveContainer>
                            </div>
                        </div>

                        <div className="bg-white p-4 shadow rounded-xl w-full lg:w-1/2">
                            <div className="flex justify-between items-center mb-4">
                                <h3 className="text-lg font-semibold">Poojas by Type</h3>
                                <button className="w-24 h-7 bg-gray-200 text-gray-500 px-2 rounded flex items-center justify-between text-xs">
                                    <CalendarIcon className="w-4 h-4" />
                                    <span className="font-semibold">Today</span>
                                    <ChevronDownIcon className="w-4 h-4" />
                                </button>
                            </div>
                            <div className="flex flex-col sm:flex-row justify-between items-center">
                                <PieChart width={200} height={200}>
                                    <Pie data={pieData} cx="50%" cy="50%" innerRadius={40} outerRadius={80} paddingAngle={2}>
                                        {pieData.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                        ))}
                                    </Pie>
                                    <Tooltip />
                                </PieChart>
                                <ul className="text-xs text-gray-700">
                                    {pieData.map((item, idx) => (
                                        <li key={idx} className="flex items-center gap-2">
                                            <span className="inline-block w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[idx % COLORS.length] }}></span>
                                            {item.name}: {item.value}
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Right Section */}
                <div className="bg-indigo-100 pt-3 shadow rounded-xl w-full space-y-4">
                    <h3 className="text-lg font-semibold text-center">Temple Inventory</h3>
                    <div className="flex justify-center items-center">
                        <PieChart width={250} height={250}>
                            <Pie data={resourceData} cx="50%" cy="50%" innerRadius={60} outerRadius={90} paddingAngle={2}>
                                {resourceData.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                ))}
                            </Pie>
                            <Tooltip />
                        </PieChart>
                    </div>
                    <div className="flex justify-center items-center">
                        <ul className="text-xs text-gray-700 mt-2 grid grid-cols-2 sm:grid grid-cols-4 gap-2 list-none">
                            {resourceData.map((item, idx) => (
                                <li key={item.name} className="flex gap-1 items-center">
                                    <span className="inline-block w-2 h-2 rounded-full" style={{ backgroundColor: COLORS[idx % COLORS.length] }}></span>
                                    <div className="leading-tight">
                                        <span className="font-medium text-gray-900">{item.value}</span>
                                        <span className="text-[11px] text-gray-500 block">{item.name}</span>
                                    </div>
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>
            </div>

            {/* Events, Tasks, Schedule */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Events */}
                <div className="bg-white p-2 rounded-xl shadow w-full">
                    <div className="flex gap-5 items-center">
                        <p className="text-medium font-semibold">Upcoming Temple Events <span className="text-medium">({events.length})</span></p>
                        <div className="flex gap-2">
                            <div className="flex gap-1 text-xs cursor-pointer">
                                <p> Popular </p>
                                <ChevronDownIcon className="w-4 h-4" />
                            </div>
                            <p className="text-xs cursor-pointer">See All</p>
                        </div>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-1 h-[300px] overflow-y-auto gap-4">
                        {events.map((job, idx) => <EventCard key={idx} job={job} />)}
                    </div>
                </div>

                {/* Tasks */}
                <div className="bg-white p-4 rounded-xl shadow w-full">
                    <div className="flex justify-between mb-3">
                        <h3 className="text-md font-semibold">Temple Tasks</h3>
                        <button className="w-5 h-5 bg-green-300 p-1 rounded"><PlusIcon /></button>
                    </div>
                    <div className="space-y-4">
                        {tasks.map((task, idx) => (
                            <div key={idx} className="flex items-center gap-4 bg-gray-200 rounded-lg p-1">
                                <div className="relative w-12 h-12">
                                    <svg className="w-12 h-12 transform -rotate-90" viewBox="0 0 36 36">
                                        <path
                                            className="text-blue-200"
                                            stroke="currentColor"
                                            strokeWidth="3"
                                            fill="none"
                                            d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                                        />
                                        <path
                                            className="text-blue-500"
                                            stroke="currentColor"
                                            strokeWidth="3"
                                            strokeDasharray={`${task.percent}, 100`}
                                            fill="none"
                                            d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                                        />
                                    </svg>
                                    <div className="absolute inset-0 flex items-center justify-center text-xs font-semibold text-gray-700">
                                        {task.percent}%
                                    </div>
                                </div>
                                <div>
                                    <h4 className="text-sm font-semibold text-gray-800">{task.title}</h4>
                                    <p className="text-xs text-gray-500">{task.stage} — {task.date}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Schedule */}
                <div className="bg-white p-4 rounded-xl shadow w-full">
                    <div className="flex justify-between mb-3">
                        <h3 className="text-md font-semibold">Daily Schedule</h3>
                        <button className="w-24 h-7 bg-gray-200 text-gray-500 px-2 rounded flex items-center justify-between text-xs">
                            <CalendarIcon className="w-4 h-4" />
                            <span className="font-semibold">Today</span>
                            <ChevronDownIcon className="w-4 h-4" />
                        </button>
                    </div>
                    <div>
                        {schedule.map((item, index) => (
                            <div key={index} className="flex items-start gap-4 relative mt-2">
                                <div className="w-[18%] pt-1 text-xs font-medium text-gray-500">{item.time}</div>
                                <div className="flex flex-col items-center relative">
                                    <span className={`w-3 h-3 rounded-full border-2 border-white shadow ${item.color}`} />
                                    <div className="w-px border-l-2 border-dashed mt-1 min-h-10" style={{ borderColor: item.color.replace("bg-", "#") }} />
                                </div>
                                <div className={`w-[75%] flex flex-col gap-1 p-3 rounded-xl ${item.color}`}>
                                    <span className="text-sm font-semibold text-gray-900">{item.title}</span>
                                    <span className="text-xs text-gray-700">{item.dept}</span>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default TempleDashboard;
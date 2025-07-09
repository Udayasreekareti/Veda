// TempleDashboard.jsx
import React, { Fragment, useContext, useEffect, useRef, useState } from "react";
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
import { Popover } from "@headlessui/react";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import { format } from "date-fns";
import { Dialog, Transition } from '@headlessui/react';

const TempleDashboard = () => {
    const { rootContext, setRootContext } = useContext(RootContext);
    const [selectedDate, setSelectedDate] = useState(new Date());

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
            details: {
                temple: "Sri Venkateswara Temple",
                lastMonth: 110,
                growth: "10 more than last month",
            }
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
            details: {
                temple: "Sri Rama Temple",
                lastMonth: "₹12,750",
                drop: "₹250 less than last month",
            }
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
            details: {
                temple: "Sri Durga Temple",
                lastMonth: 218,
                growth: "18 more than last month",
            }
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
            details: {
                temple: "Sri Lakshmi Temple",
                lastMonth: 50,
                drop: "2 fewer than last month",
            }
        },
    ]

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

    // const [startDate, setStartDate] = useState(new Date());
    const [filterType, setFilterType] = useState("Popular");
    const [showTaskForm, setShowTaskForm] = useState(false);
    const [newTask, setNewTask] = useState({ title: "", stage: "", date: "", percent: 0 });

    const tasks = [
        { percent: 40, title: "Prepare Garlands", stage: "Morning Rituals", date: "Jul 5, 2025" },
        { percent: 60, title: "Clean Sanctum", stage: "Maintenance", date: "Jul 5, 2025" },
        { percent: 30, title: "Prepare Prasadam", stage: "Offering", date: "Jul 5, 2025" },
        { percent: 50, title: "Purohit Assignment", stage: "Service", date: "Jul 5, 2025" },
    ];
    const [taskList, setTaskList] = useState(tasks);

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
        {
            title: "Ganapathi Homam",
            icon: <FaPrayingHands className="text-xl text-pink-600" />,
            tags: ["Special", "Morning"],
            salary: "6:00 AM - 7:00 AM",
            applicants: 100,
        },
        {
            title: "Navagraha Puja",
            icon: <FaFileAlt className="text-xl text-blue-500" />,
            tags: ["Remedial", "Afternoon"],
            salary: "12:00 PM - 1:00 PM",
            applicants: 70,
        },
        {
            title: "Rudra Abhishekam",
            icon: <FaBell className="text-xl text-red-500" />,
            tags: ["Weekly", "Morning"],
            salary: "8:00 AM - 9:00 AM",
            applicants: 110,
        },
        {
            title: "Deepotsavam",
            icon: <FaUserTie className="text-xl text-yellow-600" />,
            tags: ["Festival", "Evening"],
            salary: "7:00 PM - 8:00 PM",
            applicants: 130,
        },
        {
            title: "Annadanam",
            icon: <FaBoxes className="text-xl text-green-700" />,
            tags: ["Charity", "Noon"],
            salary: "1:00 PM - 2:00 PM",
            applicants: 95,
        },
        {
            title: "Satyanarayana Puja",
            icon: <FaFileAlt className="text-xl text-orange-500" />,
            tags: ["Monthly", "Evening"],
            salary: "5:30 PM - 7:00 PM",
            applicants: 85,
        },
        {
            title: "Krishna Janmashtami",
            icon: <FaPrayingHands className="text-xl text-indigo-500" />,
            tags: ["Festival", "Midnight"],
            salary: "11:00 PM - 12:30 AM",
            applicants: 200,
        }
    ];


    const filteredEvents = filterType === "Popular"
        ? [...events].sort((a, b) => b.applicants - a.applicants).slice(0, 4)
        : events;
    function handleAddTask() {
        setTaskList([...taskList, newTask]);
        setNewTask({ title: "", stage: "", date: "", percent: 0 });
        setShowTaskForm(false);
    }

    function EventCard({ job }) {
        return (
            <div className="p-3 sm:p-2 lg:p-5 border border-gray-100 rounded-xl shadow-md space-y-3 w-full max-w-md sm:max-w-none">
                <div className="flex items-center gap-2">
                    {job.icon}
                    <h2 className="text-sm sm:text-base font-semibold text-gray-800">{job.title}</h2>
                </div>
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
                <div className="flex sm:justify-between sm:items-center gap-1 sm:gap-0">
                    <p className="text-xs sm:text-sm font-semibold text-gray-900">{job.salary}</p>
                    <p className="text-xs sm:text-sm text-gray-500">{job.applicants} Attendees</p>
                </div>
            </div>
        );
    }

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
    const [dateRange, setDateRange] = useState([null, null]);
    const [startDate, endDate] = dateRange;

    const displayDate = selectedDate ? format(selectedDate, "dd MMM yyyy") : "Today";
    const display2Date = selectedDate ? format(selectedDate, "dd MMM yyyy") : "Today";
    let display1Date = "Today";
    if (startDate && endDate) {
        const sameMonth = format(startDate, "MMM yyyy") === format(endDate, "MMM yyyy");
        if (sameMonth) {
            display1Date = `${format(startDate, "d")}–${format(endDate, "d MMM")}`;
        } else {
            display1Date = `${format(startDate, "d MMM")} – ${format(endDate, "d MMM")}`;
        }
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
                                    <Popover className="relative">
                                        <Popover.Button className="text-sm text-gray-600 mb-2 cursor-pointer font-semibold">...</Popover.Button>

                                        <Popover.Panel className="absolute z-10 w-56 right-[-35px] mt-2 bg-white rounded-lg shadow-lg p-4 text-sm text-gray-700 space-y-1">
                                            <p><span className="font-semibold">Temple:</span> {item.details.temple}</p>
                                            {item.details.lastMonth && (
                                                <p><span className="font-semibold">Last Month:</span> {item.details.lastMonth}</p>
                                            )}
                                            {item.details.growth && (
                                                <p><span className="font-semibold">Growth:</span> {item.details.growth}</p>
                                            )}
                                            {item.details.drop && (
                                                <p><span className="font-semibold">Drop:</span> {item.details.drop}</p>
                                            )}
                                        </Popover.Panel>
                                    </Popover>
                                </div>
                                <div className="flex mt-2 justify-between items-center flex-wrap">
                                    <h2 className="text-2xl font-bold">{item.value}</h2>
                                    <p className="text-xs mt-1">{item.change}</p>
                                </div>
                            </div>
                        ))}
                    </div>


                    {/* Charts */}
                    <div className="flex flex-col lg:flex-row gap-6">
                        <div className="bg-white p-4 shadow rounded-xl w-full lg:w-1/2">
                            <div className="flex justify-between items-center mb-4">
                                <h3 className="text-lg font-semibold">Daily Poojas & Donations</h3>
                                <Popover className="relative">
                                    <Popover.Button className="w-auto h-7 bg-gray-200 text-gray-500 px-2 rounded flex items-center justify-between text-xs gap-1">
                                        <CalendarIcon className="w-4 h-4" />
                                        <span className="font-semibold">{display1Date}</span>
                                        <ChevronDownIcon className="w-4 h-4" />
                                    </Popover.Button>

                                    <Popover.Panel className="absolute z-10 mt-2">
                                        <div className="bg-white p-2 rounded shadow-lg">
                                            <DatePicker
                                                selectsRange
                                                startDate={startDate}
                                                endDate={endDate}
                                                onChange={(update) => setDateRange(update)}
                                                inline
                                            />
                                        </div>
                                    </Popover.Panel>
                                </Popover>
                            </div>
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
                                <Popover className="relative ">
                                    <Popover.Button className="w-32 h-7 bg-gray-200 text-gray-500 px-2 rounded flex items-center justify-between text-xs">
                                        <CalendarIcon className="w-4 h-4" />
                                        <span className="font-semibold">{display2Date}</span>
                                        <ChevronDownIcon className="w-4 h-4" />
                                    </Popover.Button>

                                    <Popover.Panel className="absolute z-10 mt-2 right-0">
                                        <div className="bg-white p-2 rounded shadow-lg">
                                            <DatePicker
                                                selected={selectedDate}
                                                onChange={(date) => setSelectedDate(date)}
                                                inline
                                            />
                                        </div>
                                    </Popover.Panel>
                                </Popover>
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
                        <p className="text-medium font-semibold">Upcoming Temple Events <span className="text-medium">({filteredEvents.length})</span></p>
                        <div className="flex gap-2">
                            <div
                                onClick={() => setFilterType("Popular")}
                                className={`flex gap-1 text-xs cursor-pointer ${filterType === "Popular" ? "text-red-500 font-bold text-lg" : "text-blue-400 hover:text-orange-600"}`}
                            >
                                <p>Popular</p>
                            </div>
                            <p
                                onClick={() => setFilterType("All")}
                                className={`text-xs cursor-pointer ${filterType === "All" ? "text-red-500 font-bold text-lg" : "text-blue-400 hover:text-orange-600"}`}
                            >
                                See All
                            </p>
                        </div>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-1 h-[300px] overflow-y-auto gap-4">
                        {filteredEvents.map((job, idx) => <EventCard key={idx} job={job} />)}
                    </div>
                </div>

                {/* Tasks */}
                <div className="bg-white p-4 rounded-xl shadow w-full">
                    <div className="flex justify-between items-center mb-3">
                        <h3 className="text-md font-semibold">Temple Tasks</h3>
                        <button className="w-5 h-5 bg-green-300 p-1 rounded" onClick={() => setShowTaskForm(!showTaskForm)}><PlusIcon /></button>
                    </div>
                    <Transition appear show={showTaskForm} as={Fragment}>
                        <Dialog as="div" className="relative z-50" onClose={() => setShowTaskForm(false)}>
                            <Transition.Child
                                as={Fragment}
                                enter="ease-out duration-300" enterFrom="opacity-0" enterTo="opacity-100"
                                leave="ease-in duration-200" leaveFrom="opacity-100" leaveTo="opacity-0"
                            >
                                <div className="fixed inset-0 bg-black bg-opacity-25" />
                            </Transition.Child>

                            <div className="fixed inset-0 overflow-y-auto">
                                <div className="flex min-h-full items-center justify-center p-4 text-center">
                                    <Transition.Child
                                        as={Fragment}
                                        enter="ease-out duration-300" enterFrom="opacity-0 scale-95" enterTo="opacity-100 scale-100"
                                        leave="ease-in duration-200" leaveFrom="opacity-100 scale-100" leaveTo="opacity-0 scale-95"
                                    >
                                        <Dialog.Panel className="w-full max-w-md transform overflow-hidden rounded-2xl bg-white p-6 text-left align-middle shadow-xl transition-all">
                                            <Dialog.Title as="h3" className="text-lg font-medium leading-6 text-gray-900">Add New Task</Dialog.Title>
                                            <div className="mt-4 space-y-4">
                                                <div>
                                                    <label className="block text-sm font-medium mb-1">Task Title</label>
                                                    <input type="text" placeholder="Enter task title" value={newTask.title} onChange={(e) => setNewTask({ ...newTask, title: e.target.value })} className="w-full border rounded px-3 py-2 transition-all focus:outline-none focus:ring-2 focus:ring-orange-500" />
                                                </div>
                                                <div>
                                                    <label className="block text-sm font-medium mb-1">Stage</label>
                                                    <input type="text" placeholder="Enter stage" value={newTask.stage} onChange={(e) => setNewTask({ ...newTask, stage: e.target.value })} className="w-full border rounded px-3 py-2 transition-all focus:outline-none focus:ring-2 focus:ring-orange-500" />
                                                </div>
                                                <div>
                                                    <label className="block text-sm font-medium mb-1">Date</label>
                                                    <input type="date" value={newTask.date} onChange={(e) => setNewTask({ ...newTask, date: e.target.value })} className="w-full border rounded px-3 py-2 transition-all focus:outline-none focus:ring-2 focus:ring-orange-500" />
                                                </div>
                                                <div>
                                                    <label className="block text-sm font-medium mb-1">Progress %</label>
                                                    <input type="number" placeholder="Enter progress" value={newTask.percent} onChange={(e) => setNewTask({ ...newTask, percent: e.target.value })} className="w-full border rounded px-3 py-2 transition-all focus:outline-none focus:ring-2 focus:ring-orange-500" />
                                                </div>
                                                <div className="flex gap-2 justify-end">
                                                    <button className="bg-gray-300 text-gray-700 px-4 py-2 rounded text-sm" onClick={() => setShowTaskForm(false)}>Cancel</button>
                                                    <button className="bg-orange-500 text-white px-4 py-2 rounded text-sm" onClick={handleAddTask}>Add</button>
                                                </div>
                                            </div>
                                        </Dialog.Panel>
                                    </Transition.Child>
                                </div>
                            </div>
                        </Dialog>
                    </Transition>
                    <div className="space-y-4">
                        {taskList.map((task, idx) => (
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
                        <Popover className="relative ">
                            <Popover.Button className="w-32 h-7 bg-gray-200 text-gray-500 px-2 rounded flex items-center justify-between text-xs">
                                <CalendarIcon className="w-4 h-4" />
                                <span className="font-semibold">{displayDate}</span>
                                <ChevronDownIcon className="w-4 h-4" />
                            </Popover.Button>

                            <Popover.Panel className="absolute z-10 mt-2 right-0">
                                <div className="bg-white p-2 rounded shadow-lg">
                                    <DatePicker
                                        selected={selectedDate}
                                        onChange={(date) => setSelectedDate(date)}
                                        inline
                                    />
                                </div>
                            </Popover.Panel>
                        </Popover>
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
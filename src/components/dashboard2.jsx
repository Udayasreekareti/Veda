import React from 'react';
import { FaPrayingHands, FaCalendarAlt, FaUser, FaStar, FaClipboardList, FaHeartbeat, FaRunning } from 'react-icons/fa';
import { MdCalendarToday } from 'react-icons/md';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const data = [
    { name: 'Mon', darshan: 240, pooja: 140 },
    { name: 'Tue', darshan: 221, pooja: 130 },
    { name: 'Wed', darshan: 229, pooja: 160 },
    { name: 'Thu', darshan: 200, pooja: 120 },
    { name: 'Fri', darshan: 218, pooja: 110 },
    { name: 'Sat', darshan: 250, pooja: 170 },
    { name: 'Sun', darshan: 300, pooja: 190 },
];

const Dashboard2 = () => {
    return (
        <div className="min-h-screen bg-gray-100 p-6 font-sans text-gray-800 ml-16 mt-16">
            {/* Top Section: Progress + Chart + Activity */}
            <div className="bg-white rounded-2xl shadow-md p-6 flex flex-col lg:flex-row gap-6 mb-6">
                {/* Left: Progress Rings */}
                <div className="w-full lg:w-1/3">
                    <h3 className="text-lg font-semibold mb-4">Darshan Stats</h3>
                    <div className="flex justify-center items-center">
                        <div className="relative w-40 h-40">
                            <svg className="absolute top-0 left-0 w-full h-full rotate-[-90deg]">
                                {/* Outer Ring (Progress 85%) */}
                                <circle cx="50%" cy="50%" r="70" stroke="#e5e7eb" strokeWidth="8" fill="none" />
                                <circle
                                    cx="50%"
                                    cy="50%"
                                    r="70"
                                    stroke="#60a5fa"
                                    strokeWidth="8"
                                    fill="none"
                                    strokeDasharray={2 * Math.PI * 70}
                                    strokeDashoffset={(1 - 0.85) * 2 * Math.PI * 70}
                                    strokeLinecap="round"
                                    transform="rotate(2 50% 50%)"
                                />

                                {/* Middle Ring (Progress 75%) */}
                                <circle cx="50%" cy="50%" r="56" stroke="#e5e7eb" strokeWidth="8" fill="none" />
                                <circle
                                    cx="50%"
                                    cy="50%"
                                    r="56"
                                    stroke="#facc15"
                                    strokeWidth="8"
                                    fill="none"
                                    strokeDasharray={2 * Math.PI * 56}
                                    strokeDashoffset={(1 - 0.75) * 2 * Math.PI * 56}
                                    strokeLinecap="round"
                                    transform="rotate(2 50% 50%)"
                                />

                                {/* Inner Ring (Progress 65%) */}
                                <circle cx="50%" cy="50%" r="42" stroke="#e5e7eb" strokeWidth="8" fill="none" />
                                <circle
                                    cx="50%"
                                    cy="50%"
                                    r="42"
                                    stroke="#34d399"
                                    strokeWidth="8"
                                    fill="none"
                                    strokeDasharray={2 * Math.PI * 42}
                                    strokeDashoffset={(1 - 0.45) * 2 * Math.PI * 42}
                                    strokeLinecap="round"
                                    transform="rotate(2 50% 50%)"
                                />
                            </svg>

                            <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-center">
                                <span className="text-2xl font-bold">{68.33}</span>
                            </div>
                        </div>
                    </div>
                    <div>
                        <p className='font-medium'>Vip darshan <span className="text-lg font-bold text-[#34d399]">45%</span></p>
                        <p className='font-medium'>Normal darshan <span className="text-lg font-bold text-[#60a5fa]">85%</span></p>
                        <p className='font-medium'>Free darshan <span className="text-lg font-bold text-[#facc15]">75%</span></p>
                    </div>
                </div>

                {/* Middle: Line Chart */}
                <div className="w-full lg:w-1/3">
                    <h3 className="text-lg font-semibold mb-4">Weekly Activity</h3>
                    <ResponsiveContainer width="100%" height={200}>
                        <LineChart data={data} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
                            <CartesianGrid stroke="none" strokeDasharray="3 3" />
                            <XAxis dataKey="name" />
                            <YAxis />
                            <Tooltip />
                            <Line type="monotone" dataKey="darshan" stroke="#8884d8" strokeWidth={2} />
                            <Line type="monotone" dataKey="pooja" stroke="#82ca9d" strokeWidth={2} />
                        </LineChart>
                    </ResponsiveContainer>
                </div>

                {/* Right: Activity Card */}
                <div className="w-full lg:w-1/3">
                    <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center gap-2 text-gray-700 font-semibold text-lg">
                            <FaPrayingHands className="text-purple-600" />
                            <span>Temple Activity</span>
                        </div>
                        <div className="flex items-center gap-2 text-sm bg-lime-100 text-lime-700 px-3 py-1 rounded-full">
                            <MdCalendarToday className="text-lg" />
                            <span>Today</span>
                        </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4 text-sm text-gray-600">
                        <div>
                            <strong>Start:</strong> Gopuram Entrance
                        </div>
                        <div>
                            <strong>End:</strong> Sanctum
                        </div>
                        <div>
                            <strong>Distance:</strong> 500 m
                        </div>
                        <div>
                            <strong>Duration:</strong> 40 mins
                        </div>
                        <div>
                            <strong>Devotees:</strong> 3,200
                        </div>
                        <div>
                            <strong>Poojas:</strong> 6 Completed
                        </div>
                    </div>
                    <div className="mt-4 p-3 bg-yellow-100 rounded-xl text-sm">
                        <div className="flex justify-between">
                            <span className="font-semibold text-yellow-700 flex items-center gap-2">
                                <FaHeartbeat />
                                <span>Live Status</span>
                            </span>
                            <span className="text-green-600 font-semibold">🔼 3.5% vs yesterday</span>
                        </div>
                        <div className="flex justify-between mt-2">
                            <span>Aarti</span>
                            <span className="font-bold">7:15 AM</span>
                        </div>
                        <div className="flex justify-between">
                            <span>Next Ritual</span>
                            <span className="font-bold">8:00 AM</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Bottom Section */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Upcoming Event */}
                <div className="bg-yellow-100 p-4 rounded-xl shadow-md">
                    <div className="flex justify-between mb-2">
                        <h3 className="font-semibold text-lg flex items-center gap-2"><FaCalendarAlt /> Upcoming Event</h3>
                        <button className="text-gray-600">...</button>
                    </div>
                    <div className="text-xl font-bold">Rath Yatra</div>
                    <span className="text-sm bg-white text-gray-800 px-2 py-0.5 rounded-md inline-block mt-1">Scheduled</span>
                    <p className="mt-2 text-sm">Main street to temple route on 12th July.</p>
                    <div className="mt-3 h-16 bg-white rounded-lg flex items-center justify-center text-sm text-gray-700">
                        Procession starts at 6:00 AM
                    </div>
                </div>

                {/* Volunteer Score */}
                <div className="bg-blue-100 p-4 rounded-xl shadow-md">
                    <div className="flex justify-between mb-2">
                        <h3 className="font-semibold text-lg">Volunteer Score</h3>
                        <button className="text-gray-600">...</button>
                    </div>
                    <div className="text-3xl font-bold">82%</div>
                    <span className="text-sm bg-white text-gray-800 px-2 py-0.5 rounded-md inline-block mt-1">Excellent</span>
                    <div className="flex space-x-1 mt-4">
                        {[...Array(6)].map((_, i) => (
                            <div key={i} className={`w-6 h-2 rounded-full ${i < 5 ? 'bg-blue-800' : 'bg-gray-300'}`} />
                        ))}
                    </div>
                    <p className="mt-2 text-sm">Keep up your great service!</p>
                </div>

                {/* Past Events */}
                <div className="bg-white p-4 rounded-xl shadow-md">
                    <h3 className="text-lg font-semibold mb-2 flex items-center gap-2"><FaClipboardList /> Past Events</h3>
                    <ul className="space-y-2 text-sm text-gray-700">
                        <li className="flex justify-between border-b pb-1">
                            <span>Annadanam Seva</span>
                            <span>04 July</span>
                        </li>
                        <li className="flex justify-between border-b pb-1">
                            <span>Hanuman Jayanti</span>
                            <span>28 June</span>
                        </li>
                        <li className="flex justify-between">
                            <span>Sri Rama Navami</span>
                            <span>17 April</span>
                        </li>
                    </ul>
                </div>
            </div>
        </div>
    );
};

export default Dashboard2;
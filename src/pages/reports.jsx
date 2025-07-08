// pages/Reports.jsx
import React from 'react';

const auditData = [
  { id: 1, item: 'Coconut', quantity: 100, used: 85, date: '2025-07-01' },
  { id: 2, item: 'Camphor', quantity: 50, used: 50, date: '2025-07-02' },
  { id: 3, item: 'Incense Sticks', quantity: 120, used: 110, date: '2025-07-03' },
  { id: 4, item: 'Flowers', quantity: 300, used: 280, date: '2025-07-03' },
];

export default function Reports() {
  return (
    <div>
      <div className='m-16'>
        <h1 className="text-2xl font-bold mb-4">Audit Reports</h1>
      <p className="text-gray-700 mb-6">Review detailed pooja item usage and compliance.</p>
      <div className="overflow-auto rounded-lg shadow bg-white">
        <table className="min-w-full text-sm text-left">
          <thead className="bg-gray-100 text-xs uppercase text-gray-700">
            <tr>
              <th className="px-6 py-3">ID</th>
              <th className="px-6 py-3">Item</th>
              <th className="px-6 py-3">Quantity Received</th>
              <th className="px-6 py-3">Used</th>
              <th className="px-6 py-3">Date</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {auditData.map((entry) => (
              <tr key={entry.id} className="hover:bg-gray-50">
                <td className="px-6 py-4">{entry.id}</td>
                <td className="px-6 py-4">{entry.item}</td>
                <td className="px-6 py-4">{entry.quantity}</td>
                <td className="px-6 py-4">{entry.used}</td>
                <td className="px-6 py-4">{entry.date}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      </div>
    </div>
  );
}
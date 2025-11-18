'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';

interface DeliveryZone {
  _id: string;
  name: string;
  pincodes: string[];
  cities: string[];
  states: string[];
  deliveryCharges: {
    standard: number;
    express: number;
    freeDeliveryThreshold: number;
  };
  serviceable: boolean;
  estimatedDays: {
    min: number;
    max: number;
  };
}

interface TimeSlot {
  _id: string;
  slot: string;
  startTime: string;
  endTime: string;
  maxOrders: number;
  available: boolean;
  deliveryType: 'standard' | 'express';
  additionalCharge: number;
}

export default function DeliveryManagement() {
  const [activeTab, setActiveTab] = useState<'zones' | 'slots' | 'dates'>('zones');
  const [deliveryZones, setDeliveryZones] = useState<DeliveryZone[]>([]);
  const [timeSlots, setTimeSlots] = useState<TimeSlot[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDeliveryData();
  }, [activeTab]);

  const fetchDeliveryData = async () => {
    try {
      setLoading(true);
      // In real implementation, you'd fetch from your API
      // For now, we'll use mock data
      const mockZones: DeliveryZone[] = [
        {
          _id: '1',
          name: 'Delhi NCR',
          pincodes: ['110001', '110002', '110003'],
          cities: ['New Delhi', 'Delhi'],
          states: ['Delhi'],
          deliveryCharges: {
            standard: 49,
            express: 99,
            freeDeliveryThreshold: 799
          },
          serviceable: true,
          estimatedDays: { min: 1, max: 2 }
        }
      ];

      const mockSlots: TimeSlot[] = [
        {
          _id: '1',
          slot: '9:00 AM - 12:00 PM',
          startTime: '09:00',
          endTime: '12:00',
          maxOrders: 30,
          available: true,
          deliveryType: 'standard',
          additionalCharge: 0
        }
      ];

      setDeliveryZones(mockZones);
      setTimeSlots(mockSlots);
    } catch (error) {
      console.error('Error fetching delivery data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="p-6">
        <div className="animate-pulse">Loading delivery management...</div>
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Delivery Management</h1>
        <button className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700">
          Add New Zone
        </button>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200 mb-6">
        <nav className="-mb-px flex space-x-8">
          {[
            { id: 'zones', name: 'Delivery Zones', count: deliveryZones.length },
            { id: 'slots', name: 'Time Slots', count: timeSlots.length },
            { id: 'dates', name: 'Delivery Dates', count: 0 }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`whitespace-nowrap py-2 px-1 border-b-2 font-medium text-sm ${
                activeTab === tab.id
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              {tab.name}
              <span className="ml-2 bg-gray-100 text-gray-900 py-0.5 px-2 rounded-full text-xs">
                {tab.count}
              </span>
            </button>
          ))}
        </nav>
      </div>

      {/* Content based on active tab */}
      <div className="bg-white rounded-lg shadow">
        {activeTab === 'zones' && <DeliveryZonesTab zones={deliveryZones} />}
        {activeTab === 'slots' && <TimeSlotsTab slots={timeSlots} />}
        {activeTab === 'dates' && <DeliveryDatesTab />}
      </div>
    </div>
  );
}

function DeliveryZonesTab({ zones }: { zones: DeliveryZone[] }) {
  return (
    <div className="p-6">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Zone Name
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Pincodes
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Delivery Charges
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Status
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {zones.map((zone) => (
              <tr key={zone._id}>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="text-sm font-medium text-gray-900">{zone.name}</div>
                  <div className="text-sm text-gray-500">
                    {zone.cities.join(', ')} - {zone.states.join(', ')}
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="text-sm text-gray-900">
                    {zone.pincodes.slice(0, 3).join(', ')}
                    {zone.pincodes.length > 3 && ` +${zone.pincodes.length - 3} more`}
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="text-sm text-gray-900">
                    Standard: ₹{zone.deliveryCharges.standard}
                  </div>
                  <div className="text-sm text-gray-500">
                    Express: ₹{zone.deliveryCharges.express}
                  </div>
                  <div className="text-sm text-gray-500">
                    Free above: ₹{zone.deliveryCharges.freeDeliveryThreshold}
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span
                    className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                      zone.serviceable
                        ? 'bg-green-100 text-green-800'
                        : 'bg-red-100 text-red-800'
                    }`}
                  >
                    {zone.serviceable ? 'Active' : 'Inactive'}
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                  <button className="text-blue-600 hover:text-blue-900 mr-3">
                    Edit
                  </button>
                  <button className="text-red-600 hover:text-red-900">
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function TimeSlotsTab({ slots }: { slots: TimeSlot[] }) {
  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-lg font-medium">Time Slots Management</h3>
        <button className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700">
          Add Time Slot
        </button>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {slots.map((slot) => (
          <div
            key={slot._id}
            className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow"
          >
            <div className="flex justify-between items-start mb-2">
              <h4 className="font-medium text-gray-900">{slot.slot}</h4>
              <span
                className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                  slot.available
                    ? 'bg-green-100 text-green-800'
                    : 'bg-red-100 text-red-800'
                }`}
              >
                {slot.available ? 'Active' : 'Inactive'}
              </span>
            </div>
            <div className="text-sm text-gray-600 mb-2">
              {slot.startTime} - {slot.endTime}
            </div>
            <div className="text-sm text-gray-600 mb-2">
              Type: <span className="capitalize">{slot.deliveryType}</span>
              {slot.additionalCharge > 0 && (
                <span className="text-orange-600 ml-1">
                  (+₹{slot.additionalCharge})
                </span>
              )}
            </div>
            <div className="text-sm text-gray-600">
              Max Orders: {slot.maxOrders}
            </div>
            <div className="flex space-x-2 mt-3">
              <button className="text-blue-600 text-sm hover:text-blue-800">
                Edit
              </button>
              <button className="text-red-600 text-sm hover:text-red-800">
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function DeliveryDatesTab() {
  return (
    <div className="p-6">
      <div className="text-center py-8">
        <h3 className="text-lg font-medium text-gray-900 mb-2">
          Delivery Dates Calendar
        </h3>
        <p className="text-gray-600">
          Manage delivery availability and capacity for specific dates.
        </p>
        <button className="mt-4 bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700">
          Open Calendar View
        </button>
      </div>
    </div>
  );
}
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { FaRegUser } from "react-icons/fa6";
import {
  IoLogOutOutline,
  IoArrowForwardCircleOutline,
  IoCalendarOutline,
  IoTimeOutline,
  IoCallOutline,
  IoLocationOutline,
} from "react-icons/io5";

export default function ProfilePage() {
  const router = useRouter();

  const [user, setUser] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);

  // 1️⃣ Get logged-in user from JWT
  useEffect(() => {
    fetch("/api/me")
      .then((res) => res.json())
      .then((data) => {
        if (!data.user) {
          router.push("/login");
        } else {
          setUser(data.user);
        }
      });
  }, [router]);

  // 2️⃣ Fetch orders by phone number
  useEffect(() => {
    if (!user?.phone) return;

    fetch("/api/orders/by-phone", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ phone: user.phone }),
    })
      .then((res) => res.json())
      .then((data) => setTasks(data.orders || []))
      .finally(() => setLoading(false));
  }, [user]);

  const handleLogout = async () => {
    await fetch("/api/logout", { method: "POST" });
    router.push("/");
  };

  if (!user)
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-900">
        <p className="text-indigo-400 animate-pulse">Loading profile…</p>
      </div>
    );

  return (
    <div className="min-h-screen  bg-gradient-to-br from-gray-950 to-gray-800 p-6 text-gray-100">
      {/* Header */}
      <div className="flex justify-between items-center mb-10 border-b border-gray-700 pb-4">
        <h1 className="text-4xl font-extrabold">My Profile</h1>
        <button
          onClick={handleLogout}
          className="flex items-center gap-2 bg-red-600 px-5 py-2 rounded-xl hover:bg-red-700 transition"
        >
          <IoLogOutOutline /> Logout
        </button>
      </div>

      {/* Profile Card */}
      <div className="bg-gray-800/60 p-6 rounded-2xl flex items-center gap-6 shadow-xl">
        <div className="bg-indigo-600 p-4 rounded-full">
          <FaRegUser className="w-8 h-8 text-white" />
        </div>
        <div>
          <h2 className="text-2xl font-bold">User</h2>
          <p className="text-indigo-300 font-mono">{user.phone}</p>
        </div>
      </div>

      {/* Orders */}
      <div className="mt-10">
        <h3 className="text-2xl font-bold mb-6">Order History</h3>

        {loading ? (
          <p className="text-indigo-400">Fetching orders…</p>
        ) : tasks.length === 0 ? (
          <p className="text-gray-400">No orders found.</p>
        ) : (
          <div className="grid gap-6">
            {tasks.map((task) => (
              <div
                key={task._id}
                className="bg-gray-800/60 p-5 rounded-xl border border-gray-700"
              >
                <p className="text-sm text-gray-400">
                  Order ID: <span className="text-white">{task.order_id}</span>
                </p>

                <p className="text-green-400 font-bold mt-1">
                  ₹{task.total}
                </p>

                <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                  <div>
                    <h4 className="text-indigo-300 mb-2 flex items-center gap-1">
                      <IoArrowForwardCircleOutline /> Items
                    </h4>
                    {task.cart.map((item, i) => (
                      <p key={i}>
                        {item.name} – ₹{item.price}
                      </p>
                    ))}
                  </div>

                  <div className="space-y-1">
                    <p className="flex gap-2">
                      <IoCalendarOutline /> {task.date}
                    </p>
                    <p className="flex gap-2">
                      <IoTimeOutline /> {task.timeSlot}
                    </p>
                    <p className="flex gap-2">
                      <IoCallOutline /> {task.phone}
                    </p>
                    <p className="flex gap-2">
                      <IoLocationOutline /> {task.address}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

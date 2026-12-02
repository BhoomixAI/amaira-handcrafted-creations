"use client";

import { useState, useEffect } from "react";

export default function AdminAnalyticsPage() {
  const [data, setData] = useState(null);

  useEffect(() => {
    fetch("/api/admin/analytics")
      .then((res) => res.json())
      .then((result) => {
        setData(result);
      })
      .catch(() => {
        setData(null);
      });
  }, []);

  if (!data) {
    return (
      <div className="p-4">
        <p>Loading analytics...</p>
      </div>
    );
  }

  return (
    <div className="p-4">
      <p>Analytics data would be displayed here.</p>
    </div>
  );
}

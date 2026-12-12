
import { useEffect, useState } from "react";
import api from "../services/api";
import useAuth from "../hooks/useAuth";

export default function AdminAnalytics() {

  const { token } = useAuth();

  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {

    api.get("/analytics/summary", {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    })
      .then((response) => setData(response.data))
      .catch(() => setError("Unable to load analytics."));

  }, [token]);

  return (
    <div className="p-6 text-white space-y-6">

      <h1 className="text-3xl font-bold">
        Admin Analytics
      </h1>

      {error && (
        <p className="text-red-400">{error}</p>
      )}

      {!data && !error && <p>Loading...</p>}

      <div className="grid md:grid-cols-2 xl:grid-cols-4 gap-5">

        {Object.entries(data || {}).map(([key, value]) => (

          <div
            key={key}
            className="bg-slate-900 border border-slate-800 rounded-xl p-6"
          >

            <p className="text-slate-400 capitalize">
              {key.replaceAll("_", " ")}
            </p>

            <p className="text-3xl font-bold mt-3">
              {value}
            </p>

          </div>

        ))}

      </div>

    </div>
  );
}

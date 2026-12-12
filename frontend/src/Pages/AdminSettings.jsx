
import { useEffect, useState } from "react";
import api from "../services/api";
import useAuth from "../hooks/useAuth";

export default function AdminSettings() {

  const { token } = useAuth();

  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {

    api.get("/system-settings/", {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    })
      .then((response) => setData(response.data))
      .catch(() => setError("Unable to load settings."));

  }, [token]);

  return (
    <div className="p-6 text-white space-y-6">

      <h1 className="text-3xl font-bold">
        System Settings
      </h1>

      {error && (
        <p className="text-red-400">{error}</p>
      )}

      {!data && !error && <p>Loading...</p>}

      <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">

        {Object.entries(data || {}).map(([key, value]) => (

          <div
            key={key}
            className="flex flex-wrap justify-between gap-3 border-b border-slate-800 py-4"
          >

            <span className="capitalize text-slate-400">
              {key.replaceAll("_", " ")}
            </span>

            <span>
              {String(value)}
            </span>

          </div>

        ))}

      </div>

      <p className="text-slate-400">
        System configuration is managed through
        backend environment variables.
      </p>

    </div>
  );
}

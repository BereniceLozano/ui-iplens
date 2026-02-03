import { useCallback, useEffect, useState } from "react";
import type { Ip } from "../types/Ip";
import { getIps, createIp, deleteIp } from "../services/ipService";

export function useIps() {
  const [data, setData] = useState<Ip[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      console.log("Loading IPs...");
      const res = await getIps();
      console.log("IPs loaded:", res.data);
      setData(res.data);
    } catch (err) {
      console.error("Error loading IPs:", err);
      setError("Error loading IPs");
    } finally {
      setLoading(false);
    }
  }, []);

  const addIp = async (ip: string) => {
    try {
      console.log("Adding IP:", ip);
      const response = await createIp(ip);
      await load();
      return response;
    } catch (err) {
      console.error("Error adding IP:", err);
      throw err;
    }
  };

  const removeIp = async (id: number) => {
    try {
      console.log("Removing IP:", id);
      const response = await deleteIp(id);
      await load();
      return response;
    } catch (err) {
      console.error("Error removing IP:", err);
      throw err;
    }
  };

  useEffect(() => {
    console.log("useEffect: calling load()");
    load();
  }, [load]);

  return { data, loading, error, addIp, removeIp };
}

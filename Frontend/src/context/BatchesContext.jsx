import { createContext, useCallback, useEffect, useState } from "react";
import api from "../services/api";

export const BatchesContext = createContext();

export const BatchesProvider = ({ children }) => {
  const [batches, setBatches] = useState([]);
  const [loading, setLoading] = useState(true);

  const refreshBatches = useCallback(async () => {
    if (!localStorage.getItem("token")) { setBatches([]); setLoading(false); return; }
    try { const { data } = await api.get("/batches"); setBatches(data.batches); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { refreshBatches(); }, [refreshBatches]);

  // Adds a new batch in "Processing" state, then resolves it to
  // Passed/Flagged shortly after — simulates the ML pipeline running.
  const addBatch = async ({ fabricType, meters, file }) => {
    const form = new FormData();
    form.append("fabricType", fabricType); form.append("meters", meters); form.append("file", file);
    const { data } = await api.post("/batches", form);
    setBatches((previous) => [data.batch, ...previous]);
    return data.batch;
  };

  const getBatchById = (id) => batches.find((b) => b.id === id);

  return (
    <BatchesContext.Provider value={{ batches, loading, addBatch, getBatchById, refreshBatches }}>
      {children}
    </BatchesContext.Provider>
  );
};

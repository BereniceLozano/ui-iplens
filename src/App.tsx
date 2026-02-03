import { useState, useCallback } from "react";
import { useIps } from "./hooks/useIps";
import IpForm from "./components/IpForm.tsx";
import IpFilter from "./components/IpFilter";
import IpTable from "./components/IpTable";
import { Toast } from "./components/Toast";
import IpMap from "./components/IpMap";
import "./styles/App.css";
import axios from "axios";
import type { Ip } from "./types/Ip";
import iplensLogo from "./assets/iplens-logo.png";

function App() {
  const [ip, setIp] = useState("");
  const [filter, setFilter] = useState("");
  const [filterField, setFilterField] = useState("ip");
  const { data, loading, error, addIp, removeIp } = useIps();
  const [toast, setToast] = useState<{ message: string; type: "error" | "success" | "info" } | null>(null);
  const [currentPageData, setCurrentPageData] = useState<Ip[]>([]);
  const [showAuthorLabel, setShowAuthorLabel] = useState(false);

  const handleCloseToast = useCallback(() => {
    console.log("Closing toast");
    setToast(null);
  }, []);

  const handleRemove = async (id: number) => {
    try {
      const response = await removeIp(id);
      // Verificar si el status HTTP es 200
      if (response && response.status === 200) {
        setToast({ message: "IP deleted successfully", type: "success" });
      }
    } catch (err) {
      console.error("Error removing IP:", err);
      // No mostrar toast de error aquí, solo loguear
    }
  };

  const submit = async () => {
    // Guardar el valor de la IP antes de limpiar el input
    const ipValue = ip;
    
    try {
      const response = await addIp(ip);
      // Verificar si la respuesta exitosa (HTTP 200) contiene un error en el body
      if (response) {
        const responseData = response.data as any;
        const msgError = responseData?.message;
        const status = responseData.status;
        const bodyCode = responseData?.code;
        
        console.log("Response status:", status, "Body code:", bodyCode, "Message:", msgError, "Response data:", responseData);
        
        // Intentar obtener el mensaje de diferentes formas
        let message = "";
        if (typeof responseData === "string") {
          message = responseData;
        } else if (msgError) {
          message = msgError;
        } else if (responseData?.error) {
          message = responseData.error;
        } else if (responseData?.detail) {
          message = responseData.detail;
        }
        
        const messageLower = message.toLowerCase();
        const is400Error = status === 400 || bodyCode === 400;
        const is500Error = status === 500 || bodyCode === 500;
        const hasIpExistsMessage = messageLower.includes("ip already exists") || messageLower.includes("already exists");
        
        // Verificar si el código en el body es 400 o 500 (incluso si HTTP es 200)
        if (is400Error && message && hasIpExistsMessage) {
          // Caso especial: IP already exists - mostrar mensaje original
          console.log("Detected error 400 in body code (HTTP 200), showing toast");
          setToast({ message, type: "error" });
          return;
        } else if ((is400Error || is500Error) && message) {
          // Códigos 400 o 500 - concatenar ". Try again later."
          const errorMessage = `${message}. Try again later.`;
          console.log("Detected error 400/500 in body code (HTTP 200), showing toast");
          setToast({ message: errorMessage, type: "error" });
          return;
        }
        
        // Si llegamos aquí y el HTTP status es 200, la IP se creó exitosamente
        if (response.status === 200 && !is400Error && !is500Error) {
          setToast({ message: "IP added successfully", type: "success" });
          // Establecer el filtro automáticamente
          setFilterField("ip");
          setFilter(ipValue);
        }
      }
      
      setIp("");
    } catch (err) {
      console.log("Error caught in submit:", err);
      if (axios.isAxiosError(err)) {
        const status = err.response?.status;
        const responseData = err.response?.data;
        console.log("Error status:", status);
        console.log("Error response data:", responseData);
        
        // Obtener el código del body si existe
        const bodyCode = responseData?.code;
        
        // Intentar obtener el mensaje de diferentes formas posibles
        let message = "";
        if (typeof responseData === "string") {
          message = responseData;
        } else if (responseData?.message) {
          message = responseData.message;
        } else if (responseData?.error) {
          message = responseData.error;
        } else if (responseData?.detail) {
          message = responseData.detail;
        } else {
          message = err.message;
        }
        
        console.log("Extracted message:", message);
        console.log("HTTP status:", status, "Body code:", bodyCode);
        
        // Comparación case-insensitive
        const messageLower = message.toLowerCase();
        const is400Error = status === 400 || bodyCode === 400;
        const is500Error = status === 500;
        const hasIpExistsMessage = messageLower.includes("ip already exists") || messageLower.includes("already exists");
        
        if (is400Error && message && hasIpExistsMessage) {
          // Caso especial: IP already exists - mostrar mensaje original
          console.log("Showing toast with message:", message);
          setToast({ message, type: "error" });
        } else if ((is400Error || is500Error) && message) {
          // Códigos 400 o 500 - concatenar ". Try again later."
          const errorMessage = `${message}. Try again later.`;
          console.log("Showing toast with message:", errorMessage);
          setToast({ message: errorMessage, type: "error" });
        } else {
          console.log("Error doesn't match criteria - HTTP status:", status, "Body code:", bodyCode, "message:", message);
        }
      } else {
        console.log("Error is not an axios error:", err);
      }
    }
  };

  return (
    <div className="app">
      <IpMap data={currentPageData} />
      
      <div className="app-content">
        <h2>
          <div style={{ position: "relative", display: "inline-block" }}>
            <img 
              src={iplensLogo} 
              alt="IP Lens Logo" 
              className="logo-icon" 
              onMouseEnter={() => setShowAuthorLabel(true)}
              onMouseLeave={() => setShowAuthorLabel(false)}
              style={{ cursor: "pointer", pointerEvents: "auto" }}
            />
            {showAuthorLabel && (
              <div className="author-label">
                Author: María Berenice Lozano Mercado, 2026
              </div>
            )}
          </div>
          IP Lens
        </h2>

        <IpForm value={ip} onChange={setIp} onSubmit={submit} />
        <IpFilter 
          value={filter}
          onChange={setFilter} 
          onFieldChange={setFilterField}
          filterField={filterField}
        />

        {loading && <p style={{ textAlign: "center", margin: "20px 0" }}>Loading...</p>}
        {error && <p className="error-message">{error}</p>}

        <IpTable
          data={data}
          filter={filter}
          filterField={filterField}
          onRemove={handleRemove}
          onPageDataChange={setCurrentPageData}
        />

        {toast && (
          <Toast
            message={toast.message}
            type={toast.type}
            duration={3000}
            onClose={handleCloseToast}
          />
        )}
      </div>
    </div>
  );
}

export default App;

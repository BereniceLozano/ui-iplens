import { memo, useState, useEffect } from "react";
import type { Ip } from "../types/Ip";

interface Props {
  data: Ip[];
  filter: string;
  filterField: string;
  onRemove: (id: number) => void;
  onPageDataChange?: (pageData: Ip[]) => void;
}

const ITEMS_PER_PAGE = 5;

function IpTable({ data, filter, filterField, onRemove, onPageDataChange }: Props) {
  const [currentPage, setCurrentPage] = useState(1);
  
  const filtered = data.filter(d => {
    if (!filter) return true;
    const searchValue = filter.toLowerCase();
    
    const safeToString = (value: any): string => {
      return value != null ? String(value).toLowerCase() : "";
    };
    
    switch (filterField) {
      case "ip":
        return safeToString(d.ip).includes(searchValue);
      case "continent":
        return safeToString(d.continentName).includes(searchValue) || safeToString(d.continent).includes(searchValue);
      case "country":
        return safeToString(d.countryName).includes(searchValue) || safeToString(d.country).includes(searchValue);
      case "domain":
        return safeToString(d.domain).includes(searchValue);
      case "domainType":
        return safeToString(d.domainType).includes(searchValue);
      case "type":
        return safeToString(d.type).includes(searchValue);
      default:
        return safeToString(d.ip).includes(searchValue);
    }
  });

  // Resetear a página 1 cuando cambia el filtro o el campo de filtro
  useEffect(() => {
    setCurrentPage(1);
  }, [filter, filterField]);

  const totalPages = Math.ceil(filtered.length / ITEMS_PER_PAGE);
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const endIndex = startIndex + ITEMS_PER_PAGE;
  const paginatedData = filtered.slice(startIndex, endIndex);

  // Notificar al padre cuando cambien los datos de la página actual
  useEffect(() => {
    if (onPageDataChange) {
      onPageDataChange(paginatedData);
    }
  }, [paginatedData, onPageDataChange]);

  if (filtered.length === 0) {
    return (
      <div className="table-container" style={{ textAlign: "center", padding: "clamp(20px, 4vw, 40px)", boxSizing: "border-box" }}>
        <p className="empty-message">
          {data.length === 0 ? "No hay IPs guardadas" : "No data found"}
        </p>
      </div>
    );
  }

  const handlePrevious = () => {
    setCurrentPage(prev => Math.max(1, prev - 1));
  };

  const handleNext = () => {
    setCurrentPage(prev => Math.min(totalPages, prev + 1));
  };

  const handlePageClick = (page: number) => {
    setCurrentPage(page);
  };

  return (
    <div className="table-container">
      <table className="table">
        <thead>
          <tr>
            <th>IP</th>
            <th>Continent</th>
            <th>Country</th>
            <th>Latitude</th>
            <th>Longitude</th>
            <th>Domain</th>
            <th>Company Type</th>
            <th>IP Type</th>
            <th className="delete-header"></th>
          </tr>
        </thead>
        <tbody>
          {paginatedData.map(d => (
            <tr key={d.id}>
              <td contentEditable={false}>{d.ip}</td>
              <td contentEditable={false}>{d.continent} - {d.continentName}</td>
              <td contentEditable={false}>{d.country} - {d.countryName}</td>
              <td contentEditable={false}>{d.latitude}</td>
              <td contentEditable={false}>{d.longitude}</td>
              <td contentEditable={false}>{d.domain}</td>
              <td contentEditable={false}>{d.domainType}</td>
              <td contentEditable={false}>{d.type}</td>
              <td className="delete-cell">
                <button className="btn-delete" onClick={() => onRemove(d.id)}>X</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      
      {totalPages > 1 && (
        <div className="pagination">
          <button 
            onClick={handlePrevious} 
            disabled={currentPage === 1}
            className="pagination-btn"
          >
            Preview
          </button>
          
          <div className="pagination-numbers">
            {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
              <button
                key={page}
                onClick={() => handlePageClick(page)}
                className={`pagination-number ${currentPage === page ? 'active' : ''}`}
              >
                {page}
              </button>
            ))}
          </div>
          
          <button 
            onClick={handleNext} 
            disabled={currentPage === totalPages}
            className="pagination-btn"
          >
            Below
          </button>
        </div>
      )}
    </div>
  );
}

export default memo(IpTable);

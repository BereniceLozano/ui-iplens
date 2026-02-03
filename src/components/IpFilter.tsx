import { isValidIP } from "../utils/regex";

interface Props {
  value: string;
  onChange: (value: string) => void;
  onFieldChange: (field: string) => void;
  filterField: string;
}

function IpFilter({ value, onChange, onFieldChange, filterField }: Props) {
  const handleFilterChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let cleanedValue = e.target.value;
    
    // Si el campo es IP, aplicar validación y filtro de caracteres
    if (filterField === "ip") {
      cleanedValue = cleanedValue.replace(/[^a-zA-Z0-9.:]/g, '');
    }
    
    onChange(cleanedValue);
  };

  const handleFieldChange = (field: string) => {
    onFieldChange(field);
    // Limpiar el filtro cuando cambia el campo
    onChange("");
  };

  const isIPField = filterField === "ip";
  const isValid = isIPField ? (value.length === 0 || isValidIP(value)) : true;
  const showError = isIPField && value.length > 0 && !isValid;

  return (
    <div className="filter-container">
      <select
        value={filterField}
        onChange={e => handleFieldChange(e.target.value)}
        className="filter-select"
      >
        <option value="ip">IP</option>
        <option value="continent">Continent</option>
        <option value="country">Country</option>
        <option value="domain">Domain</option>
        <option value="domainType">Company Type</option>
        <option value="type">Type</option>
      </select>
      <div className="input-with-clear">
        <input
          placeholder="Filter..."
          value={value}
          onChange={handleFilterChange}
          className={`filter-input ${showError ? "input-error" : ""}`}
        />
        {value.length > 0 && (
          <button 
            className="input-clear-btn"
            onClick={() => onChange("")}
            type="button"
          >
            X
          </button>
        )}
      </div>
    </div>
  );
}

export default IpFilter;
  
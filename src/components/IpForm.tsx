import { isValidIP } from "../utils/regex";

interface Props {
    value: string;
    onChange: (value: string) => void;
    onSubmit: () => void;
  }
  
  function IpForm({ value, onChange, onSubmit }: Props) {
    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const cleanedValue = e.target.value.replace(/[^a-zA-Z0-9.:]/g, '');
      onChange(cleanedValue);
    };

    const isValid = isValidIP(value);
    const showError = value.length > 0 && !isValid;

    return (
      <div className="controls">
        <div className="input-with-clear">
          <input
            placeholder="Enter IP"
            value={value}
            onChange={handleChange}
            className={showError ? "input-error" : ""}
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
        <button onClick={onSubmit} disabled={!isValid || value.length === 0}>Search</button>
      </div>
    );
  }
  
  export default IpForm;
  
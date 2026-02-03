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
        <input
          placeholder="Enter IP"
          value={value}
          onChange={handleChange}
          className={showError ? "input-error" : ""}
        />
        <button onClick={onSubmit} disabled={!isValid || value.length === 0}>Search</button>
      </div>
    );
  }
  
  export default IpForm;
  
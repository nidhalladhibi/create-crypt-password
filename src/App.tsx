import { useState, useEffect } from "react";
import CryptoJS from "crypto-js";
import "./App.css";

// Icônes SVG inline
const LockIcon = () => (
  <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
    <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
  </svg>
);

const EyeIcon = ({ show }: { show: boolean }) => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    {show ? (
      <>
        <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
        <circle cx="12" cy="12" r="3"></circle>
      </>
    ) : (
      <>
        <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path>
        <line x1="1" y1="1" x2="23" y2="23"></line>
      </>
    )}
  </svg>
);

const CopyIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect>
    <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
  </svg>
);

const CheckIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <polyline points="20 6 9 17 4 12"></polyline>
  </svg>
);

const HashIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <line x1="4" y1="9" x2="20" y2="9"></line>
    <line x1="4" y1="15" x2="20" y2="15"></line>
    <line x1="10" y1="3" x2="8" y2="21"></line>
    <line x1="16" y1="3" x2="14" y2="21"></line>
  </svg>
);

function App() {
  const [password, setPassword] = useState<string>("");
  const [hashedPassword, setHashedPassword] = useState<string>("");
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [copied, setCopied] = useState<boolean>(false);
  const [passwordStrength, setPasswordStrength] = useState<string>("");

  // Calculer la force du mot de passe
  useEffect(() => {
    if (!password) {
      setPasswordStrength("");
      return;
    }

    let strength = 0;
    if (password.length >= 8) strength++;
    if (password.length >= 12) strength++;
    if (/[A-Z]/.test(password)) strength++;
    if (/[0-9]/.test(password)) strength++;
    if (/[^A-Za-z0-9]/.test(password)) strength++;

    if (strength <= 2) setPasswordStrength("weak");
    else if (strength <= 3) setPasswordStrength("medium");
    else if (strength <= 4) setPasswordStrength("strong");
    else setPasswordStrength("very-strong");
  }, [password]);

  const hashPassword = (value: string): string => {
    return CryptoJS.SHA256(value).toString(CryptoJS.enc.Hex);
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!password.trim()) return;
    setHashedPassword(hashPassword(password));
  };

  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };

  const handleCopy = async () => {
    if (!hashedPassword) return;
    
    try {
      await navigator.clipboard.writeText(hashedPassword);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error("Failed to copy:", err);
    }
  };

  const getPasswordStrengthLabel = (): string => {
    switch (passwordStrength) {
      case "weak": return "Faible";
      case "medium": return "Moyen";
      case "strong": return "Fort";
      case "very-strong": return "Très fort";
      default: return "";
    }
  };

  return (
    <div className="app-container">
      <div className="card">
        <div className="card-header">
          <div className="lock-icon">
            <LockIcon />
          </div>
          <h2>Password Hasher</h2>
          <p className="subtitle">Sécurisez vos mots de passe avec SHA-256</p>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Mot de passe</label>
            <div className="input-wrapper">
              <span className="input-icon">🔐</span>
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Entrez votre mot de passe"
                className="input-field"
              />
              <button
                type="button"
                onClick={togglePasswordVisibility}
                className="toggle-btn"
                aria-label={showPassword ? "Masquer" : "Afficher"}
              >
                <EyeIcon show={showPassword} />
              </button>
            </div>
          </div>

          {password && (
            <div className="strength-meter">
              <div className="strength-label">
                <span>Force du mot de passe</span>
                <span style={{ 
                  color: passwordStrength === "weak" ? "#ef4444" :
                         passwordStrength === "medium" ? "#f59e0b" :
                         passwordStrength === "strong" ? "#10b981" :
                         passwordStrength === "very-strong" ? "#3b82f6" : "inherit",
                  fontWeight: "600"
                }}>
                  {getPasswordStrengthLabel()}
                </span>
              </div>
              <div className="strength-bar">
                <div className={`strength-fill ${passwordStrength}`}></div>
              </div>
            </div>
          )}

          <button 
            type="submit" 
            className="hash-btn"
            disabled={!password.trim()}
          >
            <HashIcon />
            Générer le hash
          </button>
        </form>

        {hashedPassword && (
          <div className="result-section">
            <div className="result-label">
              <span>🔑</span>
              Hash SHA-256
            </div>
            <div className="result-box">
              <div className="hash-value">
                {hashedPassword}
              </div>
              <button 
                className="copy-btn"
                onClick={handleCopy}
                aria-label="Copier"
              >
                {copied ? <CheckIcon /> : <CopyIcon />}
              </button>
            </div>
            
            <div className="stats-grid">
              <div className="stat-item">
                <div className="stat-value">{hashedPassword.length}</div>
                <div className="stat-label">Caractères</div>
              </div>
              <div className="stat-item">
                <div className="stat-value">SHA-256</div>
                <div className="stat-label">Algorithme</div>
              </div>
              <div className="stat-item">
                <div className="stat-value">Hex</div>
                <div className="stat-label">Format</div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;
import React from "react";

export function AuthHeader() {
  return (
    <div className="auth-header-container">
      <div className="auth-brand-logo-row">
        <div className="brand-mark">♻</div>
        <div>
          <span className="auth-brand-eyebrow">Kalol GIDC • Vijay Nagar, Indore</span>
          <h1 className="auth-brand-title">TECHFLEX PLASTO</h1>
        </div>
      </div>

      <h2 className="auth-hero-headline">
        Precision Control for Your{" "}
        <span className="auth-headline-accent">Polymer Plant.</span>
      </h2>
      <p className="auth-system-tagline">
        Monitor daily extrusion output, ready godown stock, job-work tolling, and 18% GST billing in one unified command center.
      </p>
    </div>
  );
}

export default AuthHeader;


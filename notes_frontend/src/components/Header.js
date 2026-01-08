import React from "react";
import { isMockMode, apiClient } from "../api/client";
import "./Header.css";

// PUBLIC_INTERFACE
export default function Header({ onAdd }) {
  /** App header + mock mode info banner. */
  const mock = isMockMode();
  const baseUrl = apiClient.getApiBaseUrl();

  return (
    <div className="HeaderWrap">
      <header className="Header">
        <div>
          <div className="Brand">Notes</div>
          <div className="Subtle">A simple, clean notes app</div>
        </div>

        <div className="HeaderActions">
          <button className="Btn BtnPrimary" type="button" onClick={onAdd}>
            + New note
          </button>
        </div>
      </header>

      {mock ? (
        <div className="Banner" role="status">
          <div className="BannerDot" aria-hidden="true" />
          <div className="BannerText">
            Mock mode: no backend URL configured. Notes are stored locally in your browser.
          </div>
        </div>
      ) : (
        <div className="Banner BannerInfo" role="status">
          <div className="BannerText">
            Connected to backend: <span className="Mono">{baseUrl}</span>
          </div>
        </div>
      )}
    </div>
  );
}

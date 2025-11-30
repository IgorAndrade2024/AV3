import React from "react";
import { useNavigate } from "react-router-dom";
import "./geral.css";

export default function Principaladm() {
  const navigate = useNavigate();

  return (
    <div className="page-container">
      <div className="content-wrapper">
        <div className="dashboard">
          <div className="dashboard-header">
            <h1 className="dashboard-title">Painel Administrativo</h1>
            <p className="dashboard-subtitle">
              Gerencie funcionários e usuários do sistema de produção de aeronaves.
            </p>
          </div>

          <div className="dashboard-actions">
            <button
              onClick={() => navigate("/funcionarios")}
              className="btn btn-primary btn-full"
            >
              Gerenciar Funcionários
            </button>

            <button
              onClick={() => navigate("/")}
              className="btn btn-secondary btn-full"
            >
              Sair do Sistema
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
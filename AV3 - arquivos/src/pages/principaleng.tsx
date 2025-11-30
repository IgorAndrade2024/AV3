import React from "react";
import { useNavigate } from "react-router-dom";
import "./geral.css";

export default function Principaleng() {
  const navigate = useNavigate();

  return (
    <div className="page-container">
      <div className="content-wrapper">
        <div className="dashboard">
          <div className="dashboard-header">
            <h1 className="dashboard-title">Painel do Engenheiro</h1>
            <p className="dashboard-subtitle">
              Gerencie aeronaves, peças, testes, etapas e relatórios de produção.
            </p>
          </div>

          <div className="dashboard-grid">
            <div className="card">
              <div className="card-header">
                <h3 className="card-title">Aeronaves</h3>
              </div>
              <div className="card-content">
                <p>Gerencie modelos de aeronaves e suas especificações técnicas.</p>
              </div>
              <div className="card-actions">
                <button
                  onClick={() => navigate("/aeronave")}
                  className="btn btn-primary"
                >
                  Acessar
                </button>
              </div>
            </div>

            <div className="card">
              <div className="card-header">
                <h3 className="card-title">Peças</h3>
              </div>
              <div className="card-content">
                <p>Controle o estoque e especificações das peças utilizadas.</p>
              </div>
              <div className="card-actions">
                <button
                  onClick={() => navigate("/pecas")}
                  className="btn btn-primary"
                >
                  Acessar
                </button>
              </div>
            </div>

            <div className="card">
              <div className="card-header">
                <h3 className="card-title">Testes</h3>
              </div>
              <div className="card-content">
                <p>Gerencie testes e validações de qualidade.</p>
              </div>
              <div className="card-actions">
                <button
                  onClick={() => navigate("/testes")}
                  className="btn btn-primary"
                >
                  Acessar
                </button>
              </div>
            </div>

            <div className="card">
              <div className="card-header">
                <h3 className="card-title">Etapas</h3>
              </div>
              <div className="card-content">
                <p>Acompanhe o progresso das etapas de produção.</p>
              </div>
              <div className="card-actions">
                <button
                  onClick={() => navigate("/etapas")}
                  className="btn btn-primary"
                >
                  Acessar
                </button>
              </div>
            </div>

            <div className="card">
              <div className="card-header">
                <h3 className="card-title">Relatórios</h3>
              </div>
              <div className="card-content">
                <p>Gere relatórios de entrega e produção.</p>
              </div>
              <div className="card-actions">
                <button
                  onClick={() => navigate("/relatorioEntrega")}
                  className="btn btn-primary"
                >
                  Acessar
                </button>
              </div>
            </div>
          </div>

          <div className="dashboard-actions">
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
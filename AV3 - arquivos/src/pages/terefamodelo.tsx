import React from "react";
import { useNavigate } from "react-router-dom";
import "./geral.css";

export default function Tarefamodelo() {
    const navigate = useNavigate();
  return (
    <div className="page-container">
      <div className="content-wrapper">
        <div className="card">
          <div className="card-header">
            <h1 className="card-title">Nova Tarefa</h1>
            <p className="card-content">
              Crie uma nova tarefa no sistema de produção.
            </p>
          </div>

          <form className="form" noValidate>
            <div className="form-group">
              <label htmlFor="aeronave">Aeronave</label>
              <select name="aeronave" id="aeronave" className="select">
                <option value="comercial">Comercial</option>
                <option value="militar">Militar</option>
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="nome">Nome da Tarefa</label>
              <input
                type="text"
                name="nome"
                id="nome"
                className="input"
                placeholder="Digite o nome da tarefa"
              />
            </div>

            <div className="form-group">
              <label htmlFor="prazo">Prazo</label>
              <input
                type="datetime-local"
                name="prazo"
                id="prazo"
                className="input"
              />
            </div>

            <div className="form-group">
              <label htmlFor="status">Status</label>
              <select name="status" id="status" className="select">
                <option value="pendente">Pendente</option>
                <option value="andamento">Em andamento</option>
                <option value="concluida">Concluída</option>
              </select>
            </div>

            <div className="form-group">
              <label>Funcionários</label>
              <div className="card" style={{ marginTop: "var(--space-sm)" }}>
                <div className="card-content">
                  <div className="empty-state" style={{ padding: "var(--space-md)" }}>
                    <div className="empty-state-description">
                      Funcionalidade em desenvolvimento.
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="form-actions">
              <button
                type="submit"
                className="btn btn-primary"
                onClick={() => navigate("/principaleng")}
              >
                Salvar
              </button>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => navigate("/principaleng")}
              >
                Cancelar
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
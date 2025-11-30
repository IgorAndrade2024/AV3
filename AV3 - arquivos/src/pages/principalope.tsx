import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { getLoggedUser } from "./login";
import "./geral.css";

interface Etapa {
  id: number;
  nome: string;
  prazo: string;
  status: string;
  aeronave: {
    modelo: string;
  };
  funcionarios: Array<{
    id: number;
    nome: string;
    cargo: string;
  }>;
}

export default function Principalope() {
  const navigate = useNavigate();
  const [etapas, setEtapas] = useState<Etapa[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showTasks, setShowTasks] = useState(false);

  const loadEtapas = async () => {
    setLoading(true);
    setError('');

    try {
      const user = getLoggedUser();
      if (!user) {
        setError('Usuário não logado');
        return;
      }

      const response = await fetch(`/api/etapas/funcionario/${user.id}`);
      if (!response.ok) {
        throw new Error('Erro ao carregar etapas');
      }

      const data = await response.json();
      setEtapas(data);
      setShowTasks(true);
    } catch (error) {
      console.error('Erro ao carregar etapas:', error);
      setError('Erro ao carregar etapas atribuídas');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="page-container">
        <div className="content-wrapper">
          <div className="dashboard">
            <div className="dashboard-header">
              <h1 className="dashboard-title">Painel do Operador</h1>
              <p className="dashboard-subtitle">Carregando suas tarefas...</p>
            </div>
            <div className="flex justify-center">
              <div className="loading-spinner"></div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error && showTasks) {
    return (
      <div className="page-container">
        <div className="content-wrapper">
          <div className="card">
            <div className="card-header">
              <h1 className="card-title">Minhas Tarefas</h1>
            </div>
            <div className="card-content">
              <p className="error">{error}</p>
            </div>
            <div className="card-actions">
              <button
                onClick={() => setShowTasks(false)}
                className="btn btn-secondary"
              >
                Voltar
              </button>
              <button
                onClick={() => navigate("/")}
                className="btn btn-primary"
              >
                Voltar ao Login
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Página inicial
  if (!showTasks) {
    return (
      <div className="page-container">
        <div className="content-wrapper">
          <div className="dashboard">
            <div className="dashboard-header">
              <h1 className="dashboard-title">Painel do Operador</h1>
              <p className="dashboard-subtitle">
                Bem-vindo ao sistema de gestão de produção de aeronaves.
                Acesse suas tarefas atribuídas para acompanhar o progresso.
              </p>
            </div>

            <div className="dashboard-actions">
              <button
                onClick={loadEtapas}
                className="btn btn-primary btn-full"
              >
                Acessar Tarefas
              </button>

              <button
                onClick={() => navigate("/")}
                className="btn btn-secondary btn-full"
              >
                Voltar ao Login
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Página de tarefas
  return (
    <div className="page-container">
      <div className="content-wrapper">
        <div className="card">
          <div className="card-header">
            <h1 className="card-title">Minhas Tarefas</h1>
            <p className="card-content">Suas etapas atribuídas no processo de produção.</p>
          </div>

          <div className="card-content">
            <h2 style={{ marginTop: 0, marginBottom: "var(--space-lg)" }}>Etapas Atribuídas</h2>

            {etapas.length === 0 ? (
              <div className="empty-state">
                <div className="empty-state-icon">📋</div>
                <h3 className="empty-state-title">Nenhuma tarefa atribuída</h3>
                <p className="empty-state-description">
                  Você não possui etapas atribuídas no momento.
                </p>
              </div>
            ) : (
              <div className="list">
                {etapas.map((etapa) => (
                  <div key={etapa.id} className="list-item">
                    <div className="list-item-title">{etapa.nome}</div>
                    <div className="list-item-subtitle">Aeronave: {etapa.aeronave.modelo}</div>
                    <div className="list-item-meta">
                      Prazo: {new Date(etapa.prazo).toLocaleDateString()}
                    </div>
                    <div style={{ marginTop: "var(--space-sm)" }}>
                      <span className={`status-badge ${
                        etapa.status === 'concluida' ? 'status-success' :
                        etapa.status === 'pendente' ? 'status-warning' : 'status-info'
                      }`}>
                        {etapa.status === 'concluida' ? 'Concluída' :
                         etapa.status === 'pendente' ? 'Pendente' : 'Em Progresso'}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="card-actions">
            <button
              onClick={() => setShowTasks(false)}
              className="btn btn-secondary"
            >
              Voltar ao Menu
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useNotification } from "./NotificationContext";
import "./geral.css";

interface Teste {
    id: number;
    tipo: string;
    status: string;
    aeronave: {
        modelo: string;
    };
}

export default function Testes() {
    const navigate = useNavigate();
    const [testes, setTestes] = useState<Teste[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [showDeleteConfirm, setShowDeleteConfirm] = useState<number | null>(null);
    const { showSuccess, showError } = useNotification();

    useEffect(() => {
        loadTestes();
    }, []);

    const loadTestes = async () => {
        try {
            const response = await fetch('/api/testes');
            if (!response.ok) {
                throw new Error('Erro na resposta da API');
            }
            const data = await response.json();
            setTestes(data);
        } catch (error) {
            console.error('Erro ao carregar testes:', error);
            setError('Erro ao carregar testes.');
        } finally {
            setLoading(false);
        }
    };

    const excluirTeste = async (id: number) => {
        setShowDeleteConfirm(id);
    };

    const confirmarExclusao = async () => {
        if (!showDeleteConfirm) return;

        try {
            const response = await fetch(`/api/testes/${showDeleteConfirm}`, {
                method: 'DELETE',
            });

            if (!response.ok) {
                throw new Error('Erro na resposta da API');
            }

            await loadTestes();
            showSuccess('Teste excluído', 'O teste foi removido com sucesso.');
        } catch (error) {
            console.error('Erro ao excluir teste:', error);
            showError('Erro ao excluir', 'Não foi possível excluir o teste.');
        } finally {
            setShowDeleteConfirm(null);
        }
    };

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'aprovado':
                return '#4CAF50'; // Verde
            case 'reprovado':
                return '#f44336'; // Vermelho
            default:
                return '#666'; // Cinza
        }
    };

    if (loading) {
        return (
          <div className="page-container">
            <div className="content-wrapper">
              <div className="flex justify-center mt-xl">
                <div className="loading-spinner"></div>
                <span style={{ marginLeft: "var(--space-md)" }}>Carregando testes...</span>
              </div>
            </div>
          </div>
        );
    }

  return (
    <div className="page-container">
      <div className="content-wrapper">
        <div className="card">
          <div className="card-header">
            <h1 className="card-title">Testes</h1>
            <p className="card-content">Gerencie testes e validações de qualidade.</p>
          </div>

          {error && <p className="error">{error}</p>}

          <div className="card-content">
            {testes.length === 0 ? (
              <div className="empty-state">
                <div className="empty-state-icon">🧪</div>
                <h3 className="empty-state-title">Nenhum teste encontrado</h3>
                <p className="empty-state-description">
                  Não há testes cadastrados no sistema.
                </p>
              </div>
            ) : (
              <div className="list">
                {testes.map((teste) => (
                  <div key={teste.id} className="list-item" style={{ cursor: 'default' }}>
                    <div style={{ flex: 1 }}>
                      <div className="list-item-title">Teste #{teste.id}</div>
                      <div className="list-item-subtitle">
                        Tipo: {teste.tipo} • Aeronave: {teste.aeronave.modelo}
                      </div>
                      <div style={{ marginTop: "var(--space-sm)" }}>
                        <span className={`status-badge ${
                          teste.status === 'aprovado' ? 'status-success' :
                          teste.status === 'reprovado' ? 'status-error' : 'status-info'
                        }`}>
                          {teste.status === 'aprovado' ? 'Aprovado' :
                           teste.status === 'reprovado' ? 'Reprovado' : 'Pendente'}
                        </span>
                      </div>
                    </div>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        excluirTeste(teste.id);
                      }}
                      className="btn"
                      style={{
                        padding: "var(--space-xs)",
                        backgroundColor: "#666",
                        color: "white",
                        marginLeft: "var(--space-sm)",
                        border: "none",
                        borderRadius: "var(--border-radius-sm)",
                        cursor: "pointer",
                        minWidth: "32px",
                        height: "32px",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center"
                      }}
                      title="Excluir"
                    >
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M3 6h18"></path>
                        <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"></path>
                        <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"></path>
                        <line x1="10" y1="11" x2="10" y2="17"></line>
                        <line x1="14" y1="11" x2="14" y2="17"></line>
                      </svg>
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="card-actions">
            <button
              onClick={() => navigate("/testemodelo")}
              className="btn btn-primary"
            >
              Novo Teste
            </button>
            <button
              onClick={() => navigate("/principaleng")}
              className="btn btn-secondary"
            >
              Voltar
            </button>
          </div>
        </div>
      </div>

      {/* Modal de Confirmação de Exclusão */}
      {showDeleteConfirm && (
        <div className="modal-overlay" onClick={() => setShowDeleteConfirm(null)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">Confirmar Exclusão</h3>
            </div>
            <div className="modal-body">
              <p className="modal-message">
                Tem certeza que deseja excluir este teste? Esta ação não pode ser desfeita.
              </p>
            </div>
            <div className="modal-actions">
              <button
                onClick={() => setShowDeleteConfirm(null)}
                className="btn btn-secondary"
              >
                Cancelar
              </button>
              <button
                onClick={confirmarExclusao}
                className="btn"
                style={{ backgroundColor: "var(--color-status-error)", color: "white" }}
              >
                Excluir
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
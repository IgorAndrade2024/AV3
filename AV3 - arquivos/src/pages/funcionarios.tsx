import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useNotification } from "./NotificationContext";
import "./geral.css";

interface Funcionario {
    id: number;
    nome: string;
    cargo: string;
}

export default function Funcionarios() {
    const navigate = useNavigate();
    const [funcionarios, setFuncionarios] = useState<Funcionario[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [showDeleteConfirm, setShowDeleteConfirm] = useState<number | null>(null);
    const { showSuccess, showError } = useNotification();

    useEffect(() => {
        loadFuncionarios();
    }, []);

    const loadFuncionarios = async () => {
        try {
            const response = await fetch('/api/funcionarios');
            if (!response.ok) {
                throw new Error('Erro na resposta da API');
            }
            const data = await response.json();
            setFuncionarios(data);
        } catch (error) {
            console.error('Erro ao carregar funcionários:', error);
            setError('Erro ao carregar funcionários.');
        } finally {
            setLoading(false);
        }
    };

    const excluirFuncionario = async (id: number) => {
        setShowDeleteConfirm(id);
    };

    const confirmarExclusao = async () => {
        if (!showDeleteConfirm) return;

        try {
            const response = await fetch(`/api/funcionarios/${showDeleteConfirm}`, {
                method: 'DELETE',
            });

            if (!response.ok) {
                throw new Error('Erro na resposta da API');
            }

            await loadFuncionarios();
            showSuccess('Funcionário excluído', 'O funcionário foi removido com sucesso.');
        } catch (error) {
            console.error('Erro ao excluir funcionário:', error);
            showError('Erro ao excluir', 'Não foi possível excluir o funcionário.');
        } finally {
            setShowDeleteConfirm(null);
        }
    };

    if (loading) {
        return (
          <div className="page-container">
            <div className="content-wrapper">
              <div className="flex justify-center mt-xl">
                <div className="loading-spinner"></div>
                <span style={{ marginLeft: "var(--space-md)" }}>Carregando funcionários...</span>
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
            <h1 className="card-title">Funcionários</h1>
            <p className="card-content">Gerencie os funcionários do sistema.</p>
          </div>

          {error && <p className="error">{error}</p>}

          <div className="card-content">
            {funcionarios.length === 0 ? (
              <div className="empty-state">
                <div className="empty-state-icon">👥</div>
                <h3 className="empty-state-title">Nenhum funcionário encontrado</h3>
                <p className="empty-state-description">
                  Não há funcionários cadastrados no sistema.
                </p>
              </div>
            ) : (
              <div className="list">
                {funcionarios.map((funcionario) => (
                  <div
                    key={funcionario.id}
                    className="list-item"
                    style={{ cursor: 'default' }}
                  >
                    <div 
                      style={{ flex: 1, cursor: 'pointer' }}
                      onClick={() => navigate(`/funcionariomodelo/${funcionario.id}`)}
                    >
                      <div className="list-item-title">{funcionario.nome}</div>
                      <div className="list-item-subtitle">Cargo: {funcionario.cargo}</div>
                    </div>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        excluirFuncionario(funcionario.id);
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
              onClick={() => navigate("/funcionariomodelo")}
              className="btn btn-primary"
            >
              Novo Funcionário
            </button>
            <button
              onClick={() => navigate("/principaladm")}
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
                Tem certeza que deseja excluir este funcionário? Esta ação não pode ser desfeita.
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
import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useNotification } from "./NotificationContext";
import "./geral.css";

interface Aeronave {
    id: number;
    modelo: string;
}

interface Funcionario {
    id: number;
    nome: string;
    cargo: string;
}

export default function Etapamodelo() {
    const navigate = useNavigate();
    const [aeronaves, setAeronaves] = useState<Aeronave[]>([]);
    const [funcionarios, setFuncionarios] = useState<Funcionario[]>([]);
    const [funcionariosSelecionados, setFuncionariosSelecionados] = useState<Funcionario[]>([]);
    const [formData, setFormData] = useState({
        aeronaveId: '',
        nome: '',
        prazo: '',
        status: 'pendente' as 'pendente' | 'andamento' | 'concluida'
    });
    const [loading, setLoading] = useState(false);
    const [loadingAeronaves, setLoadingAeronaves] = useState(true);
    const [loadingFuncionarios, setLoadingFuncionarios] = useState(true);
    const [error, setError] = useState('');
    const { showSuccess, showError } = useNotification();

    useEffect(() => {
        loadAeronaves();
        loadFuncionarios();
    }, []);

    const loadAeronaves = async () => {
        try {
            const response = await fetch('/api/aeronaves-select');
            if (!response.ok) {
                throw new Error('Erro na resposta da API');
            }
            const data = await response.json();
            setAeronaves(data);
        } catch (error) {
            console.error('Erro ao carregar aeronaves:', error);
            setError('Erro ao carregar aeronaves.');
        } finally {
            setLoadingAeronaves(false);
        }
    };

    const loadFuncionarios = async () => {
        try {
            const response = await fetch('/api/funcionarios');
            if (!response.ok) {
                throw new Error('Erro na resposta da API');
            }
            const data = await response.json();
            // Filtrar apenas operadores e remover campos sensíveis para exibição
            const operadoresParaExibicao = data
                .filter((f: any) => f.cargo === 'operador')
                .map((f: any) => ({
                    id: f.id,
                    nome: f.nome,
                    cargo: f.cargo
                }));
            setFuncionarios(operadoresParaExibicao);
        } catch (error) {
            console.error('Erro ao carregar funcionários:', error);
            setError('Erro ao carregar funcionários.');
        } finally {
            setLoadingFuncionarios(false);
        }
    };

    const adicionarFuncionario = (funcionario: Funcionario) => {
        if (!funcionariosSelecionados.find(f => f.id === funcionario.id)) {
            setFuncionariosSelecionados([...funcionariosSelecionados, funcionario]);
        }
    };

    const removerFuncionario = (funcionarioId: number) => {
        setFuncionariosSelecionados(funcionariosSelecionados.filter(f => f.id !== funcionarioId));
    };

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        // Validar que pelo menos um operador foi selecionado
        if (funcionariosSelecionados.length === 0) {
            setError('Selecione pelo menos um operador para a etapa.');
            setLoading(false);
            return;
        }

        try {
            const response = await fetch('/api/etapas', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    aeronaveId: parseInt(formData.aeronaveId),
                    nome: formData.nome,
                    prazo: new Date(formData.prazo),
                    status: formData.status,
                    funcionarios: {
                        connect: funcionariosSelecionados.map(f => ({ id: f.id }))
                    }
                }),
            });

            if (!response.ok) {
                throw new Error('Erro na resposta da API');
            }

            showSuccess(
              'Etapa cadastrada com sucesso!',
              'A etapa foi criada e os funcionários foram atribuídos.'
            );
            navigate("/etapas");
        } catch (error) {
            console.error('Erro ao salvar etapa:', error);
            setError('Erro ao salvar etapa. Verifique os dados e tente novamente.');
        } finally {
            setLoading(false);
        }
    };

    if (loadingAeronaves || loadingFuncionarios) {
        return <div>Carregando dados...</div>;
    }

  return (
    <div className="page-container">
      <div className="content-wrapper">
        <div className="card">
          <div className="card-header">
            <h1 className="card-title">Nova Etapa</h1>
            <p className="card-content">
              Configure uma nova etapa de produção e atribua funcionários responsáveis.
            </p>
          </div>

          {error && <p className="error">{error}</p>}

          <form onSubmit={handleSubmit} className="form" noValidate>
            <div className="form-group">
              <label htmlFor="aeronaveId">Aeronave</label>
              <select
                name="aeronaveId"
                id="aeronaveId"
                className="select"
                value={formData.aeronaveId}
                onChange={handleInputChange}
                required
              >
                <option value="">Selecione uma aeronave</option>
                {aeronaves.map((aeronave) => (
                  <option key={aeronave.id} value={aeronave.id}>
                    {aeronave.modelo}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="nome">Nome da Etapa</label>
              <input
                type="text"
                name="nome"
                id="nome"
                className="input"
                value={formData.nome}
                onChange={handleInputChange}
                placeholder="Digite o nome da etapa"
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="prazo">Prazo</label>
              <input
                type="datetime-local"
                name="prazo"
                id="prazo"
                className="input"
                value={formData.prazo}
                onChange={handleInputChange}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="status">Status</label>
              <select
                name="status"
                id="status"
                className="select"
                value={formData.status}
                onChange={handleInputChange}
                required
              >
                <option value="pendente">Pendente</option>
                <option value="andamento">Em andamento</option>
                <option value="concluida">Concluída</option>
              </select>
            </div>

            <div className="form-group">
              <label>Funcionários Atribuídos</label>
              <div className="card" style={{ marginTop: "var(--space-sm)" }}>
                <div className="card-content">
                  {funcionariosSelecionados.length > 0 ? (
                    <div className="list">
                      {funcionariosSelecionados.map((funcionario) => (
                        <div key={funcionario.id} className="list-item">
                          <div className="list-item-title">{funcionario.nome}</div>
                          <div className="list-item-subtitle">Cargo: {funcionario.cargo}</div>
                          <button
                            type="button"
                            onClick={() => removerFuncionario(funcionario.id)}
                            className="btn"
                            style={{
                              fontSize: "var(--font-size-xs)",
                              padding: "var(--space-xs) var(--space-sm)",
                              backgroundColor: "var(--color-status-error)",
                              color: "white"
                            }}
                          >
                            Remover
                          </button>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="empty-state" style={{ padding: "var(--space-lg)" }}>
                      <div className="empty-state-description">
                        Nenhum funcionário selecionado. Adicione funcionários abaixo.
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="form-group">
              <label>Adicionar Funcionários</label>
              <select
                onChange={(e) => {
                  const funcionarioId = parseInt(e.target.value);
                  if (funcionarioId) {
                    const funcionario = funcionarios.find(f => f.id === funcionarioId);
                    if (funcionario) {
                      adicionarFuncionario(funcionario);
                    }
                  }
                  e.target.value = ""; // Reset select
                }}
                className="select"
              >
                <option value="">Selecione um funcionário para adicionar</option>
                {funcionarios
                  .filter(f => !funcionariosSelecionados.find(sf => sf.id === f.id))
                  .map((funcionario) => (
                    <option key={funcionario.id} value={funcionario.id}>
                      {funcionario.nome} ({funcionario.cargo})
                    </option>
                  ))}
              </select>
            </div>
            <div className="form-actions">
              <button
                type="submit"
                className="btn btn-primary"
                disabled={loading}
              >
                {loading ? 'Salvando...' : 'Salvar'}
              </button>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => navigate("/etapas")}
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
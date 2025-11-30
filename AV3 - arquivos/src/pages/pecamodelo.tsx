import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useNotification } from "./NotificationContext";
import "./geral.css";

interface Aeronave {
    id: number;
    modelo: string;
}

export default function Pecamodelo() {
    const navigate = useNavigate();
    const [aeronaves, setAeronaves] = useState<Aeronave[]>([]);
    const [formData, setFormData] = useState({
        aeronaveId: '',
        nome: '',
        tipoPeca: 'nacional' as 'nacional' | 'importada',
        fornecedor: '',
        status: 'producao' as 'producao' | 'transporte' | 'pronto'
    });
    const [loading, setLoading] = useState(false);
    const [loadingAeronaves, setLoadingAeronaves] = useState(true);
    const [error, setError] = useState('');
    const { showSuccess, showError } = useNotification();

    useEffect(() => {
        loadAeronaves();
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

        try {
            const response = await fetch('/api/pecas', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    aeronaveId: parseInt(formData.aeronaveId),
                    nome: formData.nome,
                    tipoPeca: formData.tipoPeca,
                    fornecedor: formData.fornecedor,
                    status: formData.status
                }),
            });

            if (!response.ok) {
                throw new Error('Erro na resposta da API');
            }

            showSuccess(
              'Peça cadastrada com sucesso!',
              'A peça foi adicionada ao sistema.'
            );
            navigate("/pecas");
        } catch (error) {
            console.error('Erro ao salvar peça:', error);
            setError('Erro ao salvar peça. Verifique os dados e tente novamente.');
        } finally {
            setLoading(false);
        }
    };

    if (loadingAeronaves) {
        return (
          <div className="page-container">
            <div className="content-wrapper">
              <div className="flex justify-center mt-xl">
                <div className="loading-spinner"></div>
                <span style={{ marginLeft: "var(--space-md)" }}>Carregando aeronaves...</span>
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
            <h1 className="card-title">Nova Peça</h1>
            <p className="card-content">
              Preencha os dados para cadastrar uma nova peça no sistema.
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
              <label htmlFor="nome">Nome da Peça</label>
              <input
                type="text"
                name="nome"
                id="nome"
                className="input"
                value={formData.nome}
                onChange={handleInputChange}
                placeholder="Digite o nome da peça"
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="tipoPeca">Tipo de Peça</label>
              <select
                name="tipoPeca"
                id="tipoPeca"
                className="select"
                value={formData.tipoPeca}
                onChange={handleInputChange}
                required
              >
                <option value="nacional">Nacional</option>
                <option value="importada">Importada</option>
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="fornecedor">Fornecedor</label>
              <input
                type="text"
                name="fornecedor"
                id="fornecedor"
                className="input"
                value={formData.fornecedor}
                onChange={handleInputChange}
                placeholder="Digite o nome do fornecedor"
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
                <option value="producao">Em produção</option>
                <option value="transporte">Em transporte</option>
                <option value="pronto">Pronto para uso</option>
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
                onClick={() => navigate("/pecas")}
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
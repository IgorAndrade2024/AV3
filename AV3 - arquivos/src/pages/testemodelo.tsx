import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useNotification } from "./NotificationContext";
import "./geral.css";

interface Aeronave {
    id: number;
    modelo: string;
}

export default function Testemodelo() {
    const navigate = useNavigate();
    const [aeronaves, setAeronaves] = useState<Aeronave[]>([]);
    const [formData, setFormData] = useState({
        aeronaveId: '',
        tipo: 'eletrico' as 'eletrico' | 'hidraulico' | 'aerodinamico',
        status: 'reprovado' as 'aprovado' | 'reprovado'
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

    const handleInputChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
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
            const response = await fetch('/api/testes', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    aeronaveId: parseInt(formData.aeronaveId),
                    tipo: formData.tipo,
                    status: formData.status
                }),
            });

            if (!response.ok) {
                throw new Error('Erro na resposta da API');
            }

            showSuccess(
              'Teste cadastrado com sucesso!',
              'O resultado do teste foi registrado.'
            );
            navigate("/testes");
        } catch (error) {
            console.error('Erro ao salvar teste:', error);
            setError('Erro ao salvar teste. Verifique os dados e tente novamente.');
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
            <h1 className="card-title">Novo Teste</h1>
            <p className="card-content">
              Registre um novo teste de qualidade para uma aeronave.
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
              <label htmlFor="tipo">Tipo de Teste</label>
              <select
                name="tipo"
                id="tipo"
                className="select"
                value={formData.tipo}
                onChange={handleInputChange}
                required
              >
                <option value="eletrico">Elétrico</option>
                <option value="hidraulico">Hidráulico</option>
                <option value="aerodinamico">Aerodinâmico</option>
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="status">Resultado</label>
              <select
                name="status"
                id="status"
                className="select"
                value={formData.status}
                onChange={handleInputChange}
                required
              >
                <option value="aprovado">Aprovado</option>
                <option value="reprovado">Reprovado</option>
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
                onClick={() => navigate("/testes")}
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
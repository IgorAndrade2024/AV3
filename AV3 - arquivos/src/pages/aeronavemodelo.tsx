import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useNotification } from "./NotificationContext";
import "./geral.css";

export default function Aeronavemodelo() {
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        modelo: '',
        capacidade: '',
        alcance: '',
        tipo: 'comercial' as 'comercial' | 'militar'
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const { showSuccess, showError } = useNotification();

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        // Validação manual para prevenir dialogs do navegador
        if (!formData.modelo.trim()) {
            setError('O modelo da aeronave é obrigatório.');
            showError('Campo obrigatório', 'Digite o modelo da aeronave.');
            return;
        }

        if (!formData.capacidade || parseInt(formData.capacidade) <= 0) {
            setError('A capacidade deve ser um número maior que zero.');
            showError('Campo inválido', 'Digite uma capacidade válida.');
            return;
        }

        if (!formData.alcance || parseInt(formData.alcance) <= 0) {
            setError('O alcance deve ser um número maior que zero.');
            showError('Campo inválido', 'Digite um alcance válido.');
            return;
        }

        setLoading(true);
        setError('');

        try {
            const response = await fetch('/api/aeronaves', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    modelo: formData.modelo.trim(),
                    capacidade: parseInt(formData.capacidade),
                    alcance: parseInt(formData.alcance),
                    tipo: formData.tipo
                }),
            });

            if (!response.ok) {
                const errorData = await response.json().catch(() => ({}));
                throw new Error(errorData.message || `Erro ${response.status}: ${response.statusText}`);
            }

            showSuccess(
              'Aeronave cadastrada com sucesso!',
              'A aeronave foi adicionada ao sistema.'
            );
            navigate("/aeronave");
        } catch (error) {
            console.error('Erro ao salvar aeronave:', error);
            const errorMessage = error instanceof Error ? error.message : 'Erro desconhecido ao conectar com o servidor';
            setError(errorMessage);
            showError('Erro ao salvar aeronave', errorMessage);
        } finally {
            setLoading(false);
        }
    };

  return (
    <div className="page-container">
      <div className="content-wrapper">
        <div className="card">
          <div className="card-header">
            <h1 className="card-title">Nova Aeronave</h1>
            <p className="card-content">
              Preencha os dados para cadastrar uma nova aeronave no sistema.
            </p>
          </div>

          {error && <p className="error">{error}</p>}

          <form onSubmit={handleSubmit} className="form" noValidate>
            <div className="form-group">
              <label htmlFor="modelo">Modelo</label>
              <input
                type="text"
                name="modelo"
                id="modelo"
                className="input"
                value={formData.modelo}
                onChange={handleInputChange}
                placeholder="Digite o modelo da aeronave"
              />
            </div>

            <div className="form-group">
              <label htmlFor="capacidade">Capacidade</label>
              <input
                type="number"
                name="capacidade"
                id="capacidade"
                className="input"
                value={formData.capacidade}
                onChange={handleInputChange}
                placeholder="Número de passageiros"
                min="1"
              />
            </div>

            <div className="form-group">
              <label htmlFor="alcance">Alcance (km)</label>
              <input
                type="number"
                name="alcance"
                id="alcance"
                className="input"
                value={formData.alcance}
                onChange={handleInputChange}
                placeholder="Alcance em quilômetros"
                min="1"
              />
            </div>

            <div className="form-group">
              <label htmlFor="tipo">Tipo</label>
              <select
                name="tipo"
                id="tipo"
                className="select"
                value={formData.tipo}
                onChange={handleInputChange}
              >
                <option value="comercial">Comercial</option>
                <option value="militar">Militar</option>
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
                onClick={() => navigate("/aeronave")}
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
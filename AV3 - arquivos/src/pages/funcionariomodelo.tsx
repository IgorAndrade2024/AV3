import React, { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useNotification } from "./NotificationContext";
import "./geral.css";

export default function Funcionariomodelo() {
    const navigate = useNavigate();
    const { id } = useParams<{ id: string }>();
    const [formData, setFormData] = useState({
        nome: '',
        telefone: '',
        endereco: '',
        login: '',
        senha: '',
        cargo: 'operador' as 'administrador' | 'engenheiro' | 'operador'
    });
    const [loading, setLoading] = useState(false);
    const [loadingData, setLoadingData] = useState(false);
    const [error, setError] = useState('');
    const isEditing = !!id;
    const { showSuccess, showError } = useNotification();

    useEffect(() => {
        if (isEditing && id) {
            loadFuncionarioData(id);
        }
    }, [id, isEditing]);

    const loadFuncionarioData = async (funcionarioId: string) => {
        setLoadingData(true);
        try {
            const response = await fetch(`http://localhost:3001/api/funcionarios`);
            if (!response.ok) {
                throw new Error('Erro na resposta da API');
            }
            const funcionarios = await response.json();
            const funcionario = funcionarios.find((f: any) => f.id === parseInt(funcionarioId));

            if (funcionario) {
                setFormData({
                    nome: funcionario.nome || '',
                    telefone: funcionario.telefone || '',
                    endereco: funcionario.endereco || '',
                    login: funcionario.login || '',
                    senha: funcionario.senha || '',
                    cargo: funcionario.cargo || 'operador'
                });
            } else {
                setError('Funcionário não encontrado.');
            }
        } catch (error) {
            console.error('Erro ao carregar dados do funcionário:', error);
            setError('Erro ao carregar dados do funcionário.');
        } finally {
            setLoadingData(false);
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
            const url = '/api/funcionarios';
            const method = isEditing ? 'PUT' : 'POST';
            const bodyData = isEditing ? { ...formData, id: parseInt(id!) } : formData;

            const response = await fetch(url, {
                method: method,
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(bodyData),
            });

            if (!response.ok) {
                throw new Error('Erro na resposta da API');
            }

            showSuccess(
              `Funcionário ${isEditing ? 'atualizado' : 'cadastrado'} com sucesso!`,
              "As informações foram salvas corretamente."
            );
            navigate("/funcionarios");
        } catch (error) {
            console.error('Erro ao salvar funcionário:', error);
            setError('Erro ao salvar funcionário. Verifique os dados e tente novamente.');
        } finally {
            setLoading(false);
        }
    };

    if (loadingData) {
        return (
          <div className="page-container">
            <div className="content-wrapper">
              <div className="flex justify-center mt-xl">
                <div className="loading-spinner"></div>
                <span style={{ marginLeft: "var(--space-md)" }}>Carregando dados do funcionário...</span>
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
            <h1 className="card-title">
              {isEditing ? 'Editar Funcionário' : 'Novo Funcionário'}
            </h1>
            <p className="card-content">
              {isEditing ? 'Atualize as informações do funcionário.' : 'Preencha os dados para cadastrar um novo funcionário.'}
            </p>
          </div>

          {error && <p className="error">{error}</p>}

          <form onSubmit={handleSubmit} className="form" noValidate>
            <div className="form-group">
              <label htmlFor="nome">Nome</label>
              <textarea
                name="nome"
                id="nome"
                className="input textarea"
                value={formData.nome}
                onChange={handleInputChange}
                placeholder="Digite o nome completo"
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="telefone">Telefone</label>
              <input
                type="tel"
                name="telefone"
                id="telefone"
                className="input"
                value={formData.telefone}
                onChange={handleInputChange}
                placeholder="Digite o telefone"
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="endereco">Endereço</label>
              <textarea
                name="endereco"
                id="endereco"
                className="input textarea"
                value={formData.endereco}
                onChange={handleInputChange}
                placeholder="Digite o endereço completo"
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="login">Login</label>
              <input
                type="text"
                name="login"
                id="login"
                className="input"
                value={formData.login}
                onChange={handleInputChange}
                placeholder="Digite o login de usuário"
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="senha">Senha</label>
              <input
                type="password"
                name="senha"
                id="senha"
                className="input"
                value={formData.senha}
                onChange={handleInputChange}
                placeholder="Digite a senha"
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="cargo">Cargo</label>
              <select
                name="cargo"
                id="cargo"
                className="select"
                value={formData.cargo}
                onChange={handleInputChange}
                required
              >
                <option value="operador">Operador</option>
                <option value="engenheiro">Engenheiro</option>
                <option value="administrador">Administrador</option>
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
                onClick={() => navigate("/funcionarios")}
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
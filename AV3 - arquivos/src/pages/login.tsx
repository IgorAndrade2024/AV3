import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useNotification } from "./NotificationContext";
import "./geral.css";

// Função utilitária para recuperar dados do usuário logado
export const getLoggedUser = () => {
  const userData = localStorage.getItem('userData');
  return userData ? JSON.parse(userData) : null;
};

// Função para limpar dados do usuário (logout)
export const clearLoggedUser = () => {
  localStorage.removeItem('userData');
};

interface LoginProps {
  onLogin: () => void;
}

interface Funcionario {
  id: number;
  nome: string;
  login: string;
  senha: string;
  cargo: string;
}

export default function Login({ onLogin }: LoginProps) {
  const [usuario, setUsuario] = useState("");
  const [senha, setSenha] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { showError } = useNotification();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      // Buscar todos os funcionários para verificar credenciais
      const response = await fetch('http://localhost:3001/api/funcionarios', {
        method: 'GET',
      });

      if (!response.ok) {
        throw new Error('Erro ao conectar com o servidor');
      }

      const funcionarios: Funcionario[] = await response.json();

      // Procurar funcionário com login e senha correspondentes
      const funcionario = funcionarios.find(
        (f) => f.login === usuario && f.senha === senha
      );

      if (funcionario) {
        // Login bem-sucedido, salvar dados do usuário no localStorage
        const userData = {
          id: funcionario.id,
          nome: funcionario.nome,
          cargo: funcionario.cargo
        };
        localStorage.setItem('userData', JSON.stringify(userData));

        // Redirecionar baseado no cargo
        onLogin();

        switch (funcionario.cargo) {
          case 'administrador':
            navigate("/principaladm");
            break;
          case 'engenheiro':
            navigate("/principaleng");
            break;
          case 'operador':
          default:
            navigate("/principalope");
            break;
        }
      } else {
        showError("Credenciais inválidas", "Verifique seu usuário e senha.");
      }
    } catch (error) {
      console.error('Erro no login:', error);
      showError("Erro no login", "Tente novamente mais tarde.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-container">
      <div className="content-wrapper">
        <div className="card" style={{ maxWidth: "400px", margin: "0 auto" }}>
          <div className="card-header">
            <h1 className="card-title">Login</h1>
          </div>

          <form onSubmit={handleLogin} className="form" noValidate>
            <div className="form-group">
              <label htmlFor="usuario">Usuário</label>
              <input
                id="usuario"
                type="text"
                className="input"
                placeholder="Digite seu usuário"
                value={usuario}
                onChange={(e) => setUsuario(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="senha">Senha</label>
              <input
                id="senha"
                type="password"
                className="input"
                placeholder="Digite sua senha"
                value={senha}
                onChange={(e) => setSenha(e.target.value)}
                required
              />
            </div>

            <div className="form-actions">
              <button
                type="submit"
                className="btn btn-primary btn-full"
                disabled={loading}
              >
                {loading ? "Entrando..." : "Entrar"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

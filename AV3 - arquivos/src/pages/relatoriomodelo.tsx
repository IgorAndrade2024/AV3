import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import html2pdf from 'html2pdf.js';
import { useNotification } from "./NotificationContext";
import "./geral.css";

interface Aeronave {
    id: number;
    modelo: string;
}

interface Peca {
    id: number;
    nome: string;
    tipoPeca: string;
    fornecedor: string;
    status: string;
}

interface Etapa {
    id: number;
    nome: string;
    prazo: string;
    status: string;
    funcionarios: Array<{
        id: number;
        nome: string;
        cargo: string;
    }>;
}

export default function Relatoriomodelo() {
    const navigate = useNavigate();
    const [aeronaves, setAeronaves] = useState<Aeronave[]>([]);
    const [pecas, setPecas] = useState<Peca[]>([]);
    const [etapas, setEtapas] = useState<Etapa[]>([]);
    const [formData, setFormData] = useState({
        cliente: '',
        dataEntrega: '',
        aeronaveId: ''
    });
    const [loading, setLoading] = useState(false);
    const [loadingAeronaves, setLoadingAeronaves] = useState(true);
    const [loadingDetalhes, setLoadingDetalhes] = useState(false);
    const [error, setError] = useState('');
    const { showSuccess, showError, showWarning } = useNotification();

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

    const handleInputChange = async (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));

        // Quando a aeronave for selecionada, carregar seus detalhes
        if (name === 'aeronaveId' && value) {
            await loadAeronaveDetalhes(parseInt(value));
        } else if (name === 'aeronaveId' && !value) {
            // Limpar detalhes quando nenhuma aeronave estiver selecionada
            setPecas([]);
            setEtapas([]);
        }
    };

    const loadAeronaveDetalhes = async (aeronaveId: number) => {
        setLoadingDetalhes(true);
        try {
            // Carregar peças da aeronave
            const pecasResponse = await fetch(`/api/pecas?aeronaveId=${aeronaveId}`);
            if (pecasResponse.ok) {
                const pecasData = await pecasResponse.json();
                setPecas(pecasData);
            }

            // Carregar etapas da aeronave
            const etapasResponse = await fetch(`/api/etapas?aeronaveId=${aeronaveId}`);
            if (etapasResponse.ok) {
                const etapasData = await etapasResponse.json();
                setEtapas(etapasData);
            }
        } catch (error) {
            console.error('Erro ao carregar detalhes da aeronave:', error);
            showError('Erro ao carregar detalhes', 'Não foi possível carregar as informações da aeronave.');
        } finally {
            setLoadingDetalhes(false);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            const response = await fetch('/api/relatorios', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    cliente: formData.cliente,
                    dataEntrega: new Date(formData.dataEntrega),
                    aeronaveId: parseInt(formData.aeronaveId)
                }),
            });

            if (!response.ok) {
                throw new Error('Erro na resposta da API');
            }

            showSuccess(
              'Relatório cadastrado com sucesso!',
              'O relatório foi salvo e está disponível para visualização.'
            );
            navigate("/relatorioEntrega");
        } catch (error) {
            console.error('Erro ao salvar relatório:', error);
            setError('Erro ao salvar relatório. Verifique os dados e tente novamente.');
        } finally {
            setLoading(false);
        }
    };

    const gerarPDF = () => {
        // Verificar se os dados necessários estão preenchidos
        if (!formData.cliente || !formData.dataEntrega || !formData.aeronaveId) {
            showWarning('Campos obrigatórios', 'Preencha todos os campos antes de gerar o PDF.');
            return;
        }

        // Encontrar a aeronave selecionada
        const aeronaveSelecionada = aeronaves.find(a => a.id === parseInt(formData.aeronaveId));

        // Criar conteúdo HTML simples e direto
        const clienteNome = formData.cliente || 'NÃO DEFINIDO';
        const modeloAeronave = aeronaveSelecionada?.modelo || 'NÃO DEFINIDO';
        const dataEntrega = formData.dataEntrega ? new Date(formData.dataEntrega).toLocaleDateString('pt-BR') : 'NÃO DEFINIDA';
        const horarioEntrega = formData.dataEntrega ? new Date(formData.dataEntrega).toLocaleTimeString('pt-BR') : 'NÃO DEFINIDO';

        // Criar HTML usando concatenação ao invés de template literals
        let conteudoHTML = '<div style="font-family: Arial, sans-serif; max-width: 800px; margin: 0 auto; padding: 20px; background: white; color: black;">';
        conteudoHTML += '<div style="text-align: center; border-bottom: 2px solid #333; padding-bottom: 20px; margin-bottom: 30px;">';
        conteudoHTML += '<h1 style="color: #333; margin: 0; font-size: 24px;">RELATÓRIO DE ENTREGA</h1>';
        conteudoHTML += '<p style="color: #666; margin: 5px 0; font-size: 14px;">Sistema de Gerenciamento de Aeronaves</p>';
        conteudoHTML += '</div>';

        conteudoHTML += '<div style="margin-bottom: 20px;">';
        conteudoHTML += '<h2 style="color: #333; font-size: 18px; margin-bottom: 10px;">Informações do Cliente</h2>';
        conteudoHTML += '<p><strong>Nome do Cliente:</strong> ' + clienteNome + '</p>';
        conteudoHTML += '</div>';

        conteudoHTML += '<div style="margin-bottom: 20px;">';
        conteudoHTML += '<h2 style="color: #333; font-size: 18px; margin-bottom: 10px;">Dados da Aeronave</h2>';
        conteudoHTML += '<p><strong>Modelo:</strong> ' + modeloAeronave + '</p>';
        conteudoHTML += '</div>';

        // Adicionar seção de peças
        conteudoHTML += '<div style="margin-bottom: 20px;">';
        conteudoHTML += '<h2 style="color: #333; font-size: 18px; margin-bottom: 10px;">Peças da Aeronave</h2>';
        if (pecas.length === 0) {
            conteudoHTML += '<p style="color: #666; font-style: italic;">Nenhuma peça cadastrada para esta aeronave.</p>';
        } else {
            pecas.forEach(function(peca) {
                conteudoHTML += '<div style="margin-bottom: 10px; padding: 8px; background-color: #f9f9f9; border-radius: 4px;">';
                conteudoHTML += '<p style="margin: 0;"><strong>' + peca.nome + '</strong></p>';
                conteudoHTML += '<p style="margin: 2px 0; font-size: 12px; color: #666;">Tipo: ' + peca.tipoPeca + ' | Fornecedor: ' + peca.fornecedor + ' | Status: ' + peca.status + '</p>';
                conteudoHTML += '</div>';
            });
        }
        conteudoHTML += '</div>';

        // Adicionar seção de etapas
        conteudoHTML += '<div style="margin-bottom: 20px;">';
        conteudoHTML += '<h2 style="color: #333; font-size: 18px; margin-bottom: 10px;">Etapas de Produção</h2>';
        if (etapas.length === 0) {
            conteudoHTML += '<p style="color: #666; font-style: italic;">Nenhuma etapa cadastrada para esta aeronave.</p>';
        } else {
            etapas.forEach(function(etapa) {
                conteudoHTML += '<div style="margin-bottom: 10px; padding: 8px; background-color: #f9f9f9; border-radius: 4px;">';
                conteudoHTML += '<p style="margin: 0;"><strong>' + etapa.nome + '</strong></p>';
                conteudoHTML += '<p style="margin: 2px 0; font-size: 12px; color: #666;">Prazo: ' + new Date(etapa.prazo).toLocaleDateString('pt-BR') + ' | Status: ' + etapa.status + '</p>';
                if (etapa.funcionarios && etapa.funcionarios.length > 0) {
                    conteudoHTML += '<p style="margin: 2px 0; font-size: 12px; color: #666;">Funcionários: ' + etapa.funcionarios.map(function(f) { return f.nome + ' (' + f.cargo + ')'; }).join(', ') + '</p>';
                }
                conteudoHTML += '</div>';
            });
        }
        conteudoHTML += '</div>';

        conteudoHTML += '<div style="margin-bottom: 20px;">';
        conteudoHTML += '<h2 style="color: #333; font-size: 18px; margin-bottom: 10px;">Informações de Entrega</h2>';
        conteudoHTML += '<p><strong>Data de Entrega:</strong> ' + dataEntrega + '</p>';
        conteudoHTML += '<p><strong>Horário Estimado:</strong> ' + horarioEntrega + '</p>';
        conteudoHTML += '</div>';

        conteudoHTML += '<div style="margin-bottom: 20px;">';
        conteudoHTML += '<h2 style="color: #333; font-size: 18px; margin-bottom: 10px;">Status do Relatório</h2>';
        conteudoHTML += '<div style="background-color: #e8f5e8; padding: 10px; border-radius: 5px; border-left: 4px solid #4CAF50;">';
        conteudoHTML += '<strong style="color: #2E7D32;">✓ Relatório Gerado com Sucesso</strong>';
        conteudoHTML += '<p style="margin: 5px 0 0 0; color: #388E3C; font-size: 12px;">Gerado em ' + new Date().toLocaleString('pt-BR') + '</p>';
        conteudoHTML += '</div>';
        conteudoHTML += '</div>';

        conteudoHTML += '<div style="margin-top: 30px; text-align: center; color: #666; font-size: 12px; border-top: 1px solid #ddd; padding-top: 20px;">';
        conteudoHTML += '<p>Sistema de Gerenciamento de Aeronaves</p>';
        conteudoHTML += '<p>ID do Relatório: ' + Date.now() + '</p>';
        conteudoHTML += '</div>';
        conteudoHTML += '</div>';

        // Configurações simplificadas do PDF
        const options = {
            margin: 0.5,
            filename: `relatorio_entrega_${formData.cliente.replace(/\s+/g, '_')}_${new Date().toISOString().split('T')[0]}.pdf`,
            image: { type: 'jpeg', quality: 0.95 },
            html2canvas: {
                scale: 1,
                useCORS: true,
                letterRendering: true
            },
            jsPDF: {
                unit: 'in',
                format: 'a4',
                orientation: 'portrait',
                compress: true
            }
        };

        // Gerar PDF diretamente
        html2pdf().set(options).from(conteudoHTML).save().then(() => {
            console.log('PDF gerado com sucesso!');
        }).catch((error: any) => {
            console.error('Erro ao gerar PDF:', error);
            showError('Erro ao gerar PDF', 'Tente novamente.');
        });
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
            <h1 className="card-title">Novo Relatório de Entrega</h1>
            <p className="card-content">
              Preencha os dados para gerar um relatório de entrega de aeronave.
            </p>
          </div>

          {error && <p className="error">{error}</p>}

          <form onSubmit={handleSubmit} className="form" noValidate>
            <div className="form-group">
              <label htmlFor="cliente">Nome do Cliente</label>
              <input
                type="text"
                name="cliente"
                id="cliente"
                className="input"
                value={formData.cliente}
                onChange={handleInputChange}
                placeholder="Digite o nome do cliente"
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="dataEntrega">Data de Entrega</label>
              <input
                type="datetime-local"
                name="dataEntrega"
                id="dataEntrega"
                className="input"
                value={formData.dataEntrega}
                onChange={handleInputChange}
                required
              />
            </div>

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

            {/* Detalhes da Aeronave Selecionada */}
            {formData.aeronaveId && (
              <div className="form-group">
                <div style={{
                  border: '1px solid var(--color-border)',
                  borderRadius: 'var(--border-radius)',
                  padding: 'var(--space-lg)',
                  backgroundColor: 'var(--color-background-secondary)',
                  marginTop: 'var(--space-md)'
                }}>
                  <h3 style={{
                    marginTop: 0,
                    marginBottom: 'var(--space-lg)',
                    color: 'var(--color-text-primary)',
                    fontSize: 'var(--font-size-lg)'
                  }}>
                    Detalhes da Aeronave
                  </h3>

                  {loadingDetalhes ? (
                    <div className="flex justify-center">
                      <div className="loading-spinner"></div>
                      <span style={{ marginLeft: "var(--space-md)" }}>Carregando detalhes...</span>
                    </div>
                  ) : (
                    <div>
                      {/* Peças da Aeronave */}
                      <div style={{ marginBottom: 'var(--space-lg)' }}>
                        <h4 style={{
                          marginTop: 0,
                          marginBottom: 'var(--space-md)',
                          color: 'var(--color-text-primary)',
                          fontSize: 'var(--font-size-md)'
                        }}>
                          Peças ({pecas.length})
                        </h4>
                        {pecas.length === 0 ? (
                          <p style={{ color: 'var(--color-text-secondary)', fontStyle: 'italic' }}>
                            Nenhuma peça cadastrada para esta aeronave.
                          </p>
                        ) : (
                          <div className="list">
                            {pecas.map((peca) => (
                              <div key={peca.id} className="list-item" style={{
                                padding: 'var(--space-sm)',
                                border: '1px solid var(--color-border)',
                                borderRadius: 'var(--border-radius-sm)',
                                marginBottom: 'var(--space-xs)',
                                backgroundColor: 'var(--color-background)'
                              }}>
                                <div className="list-item-title" style={{ fontSize: 'var(--font-size-sm)' }}>
                                  {peca.nome}
                                </div>
                                <div className="list-item-subtitle" style={{ fontSize: 'var(--font-size-xs)' }}>
                                  Tipo: {peca.tipoPeca} • Fornecedor: {peca.fornecedor}
                                </div>
                                <div style={{
                                  display: 'inline-block',
                                  padding: '2px 8px',
                                  borderRadius: 'var(--border-radius-sm)',
                                  fontSize: 'var(--font-size-xs)',
                                  backgroundColor: peca.status === 'producao' ? 'var(--color-status-warning)' :
                                                 peca.status === 'pronta' ? 'var(--color-status-success)' :
                                                 'var(--color-status-info)',
                                  color: 'white',
                                  marginTop: 'var(--space-xs)'
                                }}>
                                  {peca.status}
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>

                      {/* Etapas da Aeronave */}
                      <div>
                        <h4 style={{
                          marginTop: 0,
                          marginBottom: 'var(--space-md)',
                          color: 'var(--color-text-primary)',
                          fontSize: 'var(--font-size-md)'
                        }}>
                          Etapas ({etapas.length})
                        </h4>
                        {etapas.length === 0 ? (
                          <p style={{ color: 'var(--color-text-secondary)', fontStyle: 'italic' }}>
                            Nenhuma etapa cadastrada para esta aeronave.
                          </p>
                        ) : (
                          <div className="list">
                            {etapas.map((etapa) => (
                              <div key={etapa.id} className="list-item" style={{
                                padding: 'var(--space-sm)',
                                border: '1px solid var(--color-border)',
                                borderRadius: 'var(--border-radius-sm)',
                                marginBottom: 'var(--space-xs)',
                                backgroundColor: 'var(--color-background)'
                              }}>
                                <div className="list-item-title" style={{ fontSize: 'var(--font-size-sm)' }}>
                                  {etapa.nome}
                                </div>
                                <div className="list-item-subtitle" style={{ fontSize: 'var(--font-size-xs)' }}>
                                  Prazo: {new Date(etapa.prazo).toLocaleDateString()} •
                                  Funcionários: {etapa.funcionarios.length}
                                </div>
                                <div style={{
                                  display: 'inline-block',
                                  padding: '2px 8px',
                                  borderRadius: 'var(--border-radius-sm)',
                                  fontSize: 'var(--font-size-xs)',
                                  backgroundColor: etapa.status === 'pendente' ? 'var(--color-status-warning)' :
                                                 etapa.status === 'em_progresso' ? 'var(--color-status-info)' :
                                                 'var(--color-status-success)',
                                  color: 'white',
                                  marginTop: 'var(--space-xs)'
                                }}>
                                  {etapa.status}
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            <div className="form-actions">
              <button
                type="submit"
                className="btn btn-primary"
                disabled={loading}
              >
                {loading ? 'Salvando...' : 'Salvar Relatório'}
              </button>
              <button
                type="button"
                onClick={gerarPDF}
                className="btn"
                style={{
                  backgroundColor: "var(--color-button-secondary-bg)",
                  color: "var(--color-button-secondary)"
                }}
              >
                📄 Gerar PDF
              </button>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => navigate("/relatorioEntrega")}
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
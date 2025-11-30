import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import html2pdf from 'html2pdf.js';
import { useNotification } from "./NotificationContext";
import "./geral.css";

interface Relatorio {
    id: number;
    cliente: string;
    dataEntrega: string;
    aeronaveId: number;
    aeronave: {
        id: number;
        modelo: string;
    };
}

interface RelatorioDetalhado extends Relatorio {
    pecas: Array<{
        id: number;
        nome: string;
        tipoPeca: string;
        fornecedor: string;
        status: string;
    }>;
    etapas: Array<{
        id: number;
        nome: string;
        prazo: string;
        status: string;
        funcionarios: Array<{
            id: number;
            nome: string;
            cargo: string;
        }>;
    }>;
    testes?: Array<{
        id: number;
        tipo: string;
        status: string;
    }>;
}

export default function RelatorioEntrega() {
    const navigate = useNavigate();
    const [relatorios, setRelatorios] = useState<RelatorioDetalhado[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [showDeleteConfirm, setShowDeleteConfirm] = useState<number | null>(null);
    const [expandedCards, setExpandedCards] = useState<Set<number>>(new Set());
    const { showSuccess, showError } = useNotification();

    useEffect(() => {
        loadRelatorios();
    }, []);

    // Recarregar quando a página receber foco (útil quando volta de criar um novo relatório)
    useEffect(() => {
        const handleFocus = () => {
            loadRelatorios();
        };
        window.addEventListener('focus', handleFocus);
        return () => window.removeEventListener('focus', handleFocus);
    }, []);

    const loadRelatorios = async () => {
        try {
            const response = await fetch('/api/relatorios');
            if (!response.ok) {
                throw new Error('Erro na resposta da API');
            }
            const relatoriosData = await response.json();

            // Para cada relatório, carregar detalhes da aeronave (peças, etapas e testes)
            const relatoriosDetalhados = await Promise.all(
                relatoriosData.map(async (relatorio: Relatorio) => {
                    try {
                        // Carregar peças da aeronave
                        let pecas = [];
                        try {
                            const pecasResponse = await fetch(`/api/pecas?aeronaveId=${relatorio.aeronaveId}`);
                            pecas = pecasResponse.ok ? await pecasResponse.json() : [];
                        } catch (pecasError) {
                            console.error(`Erro ao carregar peças do relatório ${relatorio.id}:`, pecasError);
                        }

                        // Carregar etapas da aeronave
                        let etapas = [];
                        try {
                            const etapasResponse = await fetch(`/api/etapas?aeronaveId=${relatorio.aeronaveId}`);
                            etapas = etapasResponse.ok ? await etapasResponse.json() : [];
                        } catch (etapasError) {
                            console.error(`Erro ao carregar etapas do relatório ${relatorio.id}:`, etapasError);
                        }

                        // Carregar testes da aeronave
                        let testes: Array<{id: number; tipo: string; status: string}> = [];
                        try {
                            // Garantir que aeronaveId seja um número válido
                            const aeronaveId = typeof relatorio.aeronaveId === 'number' 
                                ? relatorio.aeronaveId 
                                : parseInt(String(relatorio.aeronaveId));
                            
                            if (!isNaN(aeronaveId) && aeronaveId > 0) {
                                const url = `/api/testes?aeronaveId=${aeronaveId}`;
                                const testesResponse = await fetch(url);
                                
                                if (testesResponse.ok) {
                                    const testesData = await testesResponse.json();
                                    // Mapear apenas os campos necessários para exibição
                                    if (Array.isArray(testesData)) {
                                        testes = testesData.map((teste: any) => ({
                                            id: teste.id,
                                            tipo: teste.tipo,
                                            status: teste.status
                                        }));
                                    }
                                }
                            }
                        } catch (testesError) {
                            console.error(`Erro ao carregar testes do relatório ${relatorio.id}:`, testesError);
                            testes = [];
                        }

                        const relatorioDetalhado = {
                            ...relatorio,
                            pecas,
                            etapas,
                            testes: Array.isArray(testes) ? testes : []
                        };

                        return relatorioDetalhado;
                    } catch (error) {
                        console.error(`Erro geral ao carregar detalhes do relatório ${relatorio.id}:`, error);
                        return {
                            ...relatorio,
                            pecas: [],
                            etapas: [],
                            testes: []
                        };
                    }
                })
            );

            setRelatorios(relatoriosDetalhados);
        } catch (error) {
            console.error('Erro ao carregar relatórios:', error);
            setError('Erro ao carregar relatórios.');
        } finally {
            setLoading(false);
        }
    };

    const excluirRelatorio = async (id: number) => {
        setShowDeleteConfirm(id);
    };

    const confirmarExclusao = async () => {
        if (!showDeleteConfirm) return;

        try {
            const response = await fetch(`/api/relatorios/${showDeleteConfirm}`, {
                method: 'DELETE',
            });

            if (!response.ok) {
                throw new Error('Erro na resposta da API');
            }

            // Recarregar a lista de relatórios após exclusão
            await loadRelatorios();
            showSuccess('Relatório excluído', 'O relatório foi removido com sucesso.');
        } catch (error) {
            console.error('Erro ao excluir relatório:', error);
            showError('Erro ao excluir', 'Não foi possível excluir o relatório.');
        } finally {
            setShowDeleteConfirm(null);
        }
    };

    const toggleCardExpansion = (relatorioId: number) => {
        const newExpandedCards = new Set(expandedCards);
        if (newExpandedCards.has(relatorioId)) {
            newExpandedCards.delete(relatorioId);
        } else {
            newExpandedCards.add(relatorioId);
        }
        setExpandedCards(newExpandedCards);
    };

    const gerarPDF = (relatorio: RelatorioDetalhado) => {
        // Extrair dados com fallbacks
        const clienteNome = relatorio.cliente || 'NÃO DEFINIDO';
        const relatorioId = relatorio.id || 'N/A';
        const modeloAeronave = relatorio.aeronave?.modelo || 'NÃO DEFINIDO';
        const dataEntrega = relatorio.dataEntrega ? new Date(relatorio.dataEntrega).toLocaleDateString('pt-BR') : 'NÃO DEFINIDA';
        const horarioEntrega = relatorio.dataEntrega ? new Date(relatorio.dataEntrega).toLocaleTimeString('pt-BR') : 'NÃO DEFINIDO';
        const dataRegistro = (relatorio as any).createdAt ? new Date((relatorio as any).createdAt).toLocaleString('pt-BR') : new Date().toLocaleString('pt-BR');

        // Criar conteúdo HTML simples e direto usando concatenação
        let conteudoHTML = '<div style="font-family: Arial, sans-serif; max-width: 800px; margin: 0 auto; padding: 20px; background: white; color: black;">';
        conteudoHTML += '<div style="text-align: center; border-bottom: 2px solid #333; padding-bottom: 20px; margin-bottom: 30px;">';
        conteudoHTML += '<h1 style="color: #333; margin: 0; font-size: 24px;">RELATÓRIO DE ENTREGA</h1>';
        conteudoHTML += '<p style="color: #666; margin: 5px 0; font-size: 14px;">Sistema de Gerenciamento de Aeronaves</p>';
        conteudoHTML += '</div>';

        conteudoHTML += '<div style="margin-bottom: 20px;">';
        conteudoHTML += '<h2 style="color: #333; font-size: 18px; margin-bottom: 10px;">Informações do Cliente</h2>';
        conteudoHTML += '<p><strong>Nome do Cliente:</strong> ' + clienteNome + '</p>';
        conteudoHTML += '<p><strong>ID do Relatório:</strong> ' + relatorioId + '</p>';
        conteudoHTML += '</div>';

        conteudoHTML += '<div style="margin-bottom: 20px;">';
        conteudoHTML += '<h2 style="color: #333; font-size: 18px; margin-bottom: 10px;">Dados da Aeronave</h2>';
        conteudoHTML += '<p><strong>Modelo:</strong> ' + modeloAeronave + '</p>';
        conteudoHTML += '</div>';

        // Adicionar seção de peças
        conteudoHTML += '<div style="margin-bottom: 20px;">';
        conteudoHTML += '<h2 style="color: #333; font-size: 18px; margin-bottom: 10px;">Peças da Aeronave</h2>';
        if (!relatorio.pecas || relatorio.pecas.length === 0) {
            conteudoHTML += '<p style="color: #666; font-style: italic;">Nenhuma peça cadastrada para esta aeronave.</p>';
        } else {
            relatorio.pecas.forEach(function(peca) {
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
        if (!relatorio.etapas || relatorio.etapas.length === 0) {
            conteudoHTML += '<p style="color: #666; font-style: italic;">Nenhuma etapa cadastrada para esta aeronave.</p>';
        } else {
            relatorio.etapas.forEach(function(etapa) {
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

        // Adicionar seção de testes
        conteudoHTML += '<div style="margin-bottom: 20px;">';
        conteudoHTML += '<h2 style="color: #333; font-size: 18px; margin-bottom: 10px;">Testes Realizados</h2>';
        if (!relatorio.testes || relatorio.testes.length === 0) {
            conteudoHTML += '<p style="color: #666; font-style: italic;">Nenhum teste cadastrado para esta aeronave.</p>';
        } else {
            relatorio.testes.forEach(function(teste: any) {
                const statusColor = teste.status === 'aprovado' ? '#4CAF50' : '#f44336';
                const tipoFormatado = teste.tipo === 'eletrico' ? 'Elétrico' :
                                      teste.tipo === 'hidraulico' ? 'Hidráulico' :
                                      teste.tipo === 'aerodinamico' ? 'Aerodinâmico' :
                                      teste.tipo;
                conteudoHTML += '<div style="margin-bottom: 10px; padding: 8px; background-color: #f9f9f9; border-radius: 4px; border-left: 4px solid ' + statusColor + ';">';
                conteudoHTML += '<p style="margin: 0;"><strong>' + tipoFormatado + '</strong></p>';
                conteudoHTML += '<p style="margin: 2px 0; font-size: 12px; color: ' + statusColor + ';"><strong>Status: ' + teste.status.toUpperCase() + '</strong></p>';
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
        conteudoHTML += '<strong style="color: #2E7D32;">✓ Relatório Finalizado</strong>';
        conteudoHTML += '<p style="margin: 5px 0 0 0; color: #388E3C; font-size: 12px;">Registrado em ' + dataRegistro + '</p>';
        conteudoHTML += '</div>';
        conteudoHTML += '</div>';

        conteudoHTML += '<div style="margin-top: 30px; text-align: center; color: #666; font-size: 12px; border-top: 1px solid #ddd; padding-top: 20px;">';
        conteudoHTML += '<p>Sistema de Gerenciamento de Aeronaves</p>';
        conteudoHTML += '<p>ID do Relatório: ' + relatorioId + ' - Gerado em: ' + new Date().toLocaleString('pt-BR') + '</p>';
        conteudoHTML += '</div>';
        conteudoHTML += '</div>';

        // Configurações simplificadas do PDF
        const options = {
            margin: 0.5,
            filename: `relatorio_entrega_${relatorio.cliente.replace(/\s+/g, '_')}_${relatorio.id}_${new Date().toISOString().split('T')[0]}.pdf`,
            image: { type: 'jpeg' as const, quality: 0.95 },
            html2canvas: {
                scale: 1,
                useCORS: true,
                letterRendering: true
            },
            jsPDF: {
                unit: 'in',
                format: 'a4',
                orientation: 'portrait' as const,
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

    if (loading) {
        return (
          <div className="page-container">
            <div className="content-wrapper">
              <div className="flex justify-center mt-xl">
                <div className="loading-spinner"></div>
                <span style={{ marginLeft: "var(--space-md)" }}>Carregando relatórios...</span>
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
            <h1 className="card-title">Relatórios de Entrega</h1>
            <p className="card-content">Gerencie relatórios de entrega de aeronaves.</p>
          </div>

          {error && <p className="error">{error}</p>}

          <div className="card-content">
            {relatorios.length === 0 ? (
              <div className="empty-state">
                <div className="empty-state-icon">📄</div>
                <h3 className="empty-state-title">Nenhum relatório encontrado</h3>
                <p className="empty-state-description">
                  Não há relatórios de entrega cadastrados no sistema.
                </p>
              </div>
            ) : (
              <div className="list">
                {relatorios.map((relatorio) => {
                  const isExpanded = expandedCards.has(relatorio.id);
                  return (
                    <div key={relatorio.id} className="list-item">
                      <div
                        style={{
                          cursor: 'pointer',
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          width: '100%'
                        }}
                        onClick={() => toggleCardExpansion(relatorio.id)}
                      >
                        <div style={{ flex: 1 }}>
                          <div className="list-item-title">
                            Relatório #{relatorio.id}
                            <span style={{
                              marginLeft: 'var(--space-sm)',
                              fontSize: 'var(--font-size-sm)',
                              color: 'var(--color-text-secondary)'
                            }}>
                              {isExpanded ? '▼' : '▶'}
                            </span>
                          </div>
                          <div className="list-item-subtitle">
                            Cliente: {relatorio.cliente} • Aeronave: {relatorio.aeronave.modelo}
                          </div>
                          <div className="list-item-meta">
                            Data de Entrega: {new Date(relatorio.dataEntrega).toLocaleDateString()} às {new Date(relatorio.dataEntrega).toLocaleTimeString()}
                          </div>
                        </div>
                        <div style={{ marginTop: "var(--space-md)", display: "flex", gap: "var(--space-sm)" }}>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              gerarPDF(relatorio);
                            }}
                            className="btn btn-primary"
                            style={{ fontSize: "var(--font-size-sm)", padding: "var(--space-xs) var(--space-sm)" }}
                          >
                            📄 Baixar PDF
                          </button>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              excluirRelatorio(relatorio.id);
                            }}
                            className="btn"
                            style={{
                              fontSize: "var(--font-size-sm)",
                              padding: "var(--space-xs) var(--space-sm)",
                              backgroundColor: "var(--color-status-error)",
                              color: "white"
                            }}
                          >
                            🗑️ Excluir
                          </button>
                        </div>
                      </div>

                      {/* Detalhes Expandidos */}
                      {isExpanded && (
                        <div style={{
                          marginTop: 'var(--space-lg)',
                          padding: 'var(--space-lg)',
                          backgroundColor: 'var(--color-background-secondary)',
                          borderRadius: 'var(--border-radius)',
                          border: '1px solid var(--color-border)'
                        }}>
                          <h4 style={{
                            marginTop: 0,
                            marginBottom: 'var(--space-md)',
                            color: 'var(--color-text-primary)'
                          }}>
                            📋 Detalhes Completos da Aeronave
                          </h4>

                          {/* Peças da Aeronave */}
                          <div style={{ marginBottom: 'var(--space-lg)' }}>
                            <h5 style={{
                              marginTop: 0,
                              marginBottom: 'var(--space-sm)',
                              color: 'var(--color-text-primary)',
                              fontSize: 'var(--font-size-md)'
                            }}>
                              🔧 Peças ({relatorio.pecas?.length || 0})
                            </h5>
                            {(!relatorio.pecas || relatorio.pecas.length === 0) ? (
                              <p style={{ color: 'var(--color-text-secondary)', fontStyle: 'italic', margin: 0 }}>
                                Nenhuma peça cadastrada para esta aeronave.
                              </p>
                            ) : (
                              <div style={{ display: 'grid', gap: 'var(--space-sm)' }}>
                                {relatorio.pecas.map((peca) => (
                                  <div key={peca.id} style={{
                                    padding: 'var(--space-sm)',
                                    backgroundColor: 'var(--color-background)',
                                    border: '1px solid var(--color-border)',
                                    borderRadius: 'var(--border-radius-sm)',
                                    display: 'flex',
                                    justifyContent: 'space-between',
                                    alignItems: 'center'
                                  }}>
                                    <div>
                                      <div style={{
                                        fontWeight: 'bold',
                                        fontSize: 'var(--font-size-sm)',
                                        color: 'var(--color-text-primary)'
                                      }}>
                                        {peca.nome}
                                      </div>
                                      <div style={{
                                        fontSize: 'var(--font-size-xs)',
                                        color: 'var(--color-text-secondary)'
                                      }}>
                                        Tipo: {peca.tipoPeca} • Fornecedor: {peca.fornecedor}
                                      </div>
                                    </div>
                                    <span style={{
                                      padding: '2px 8px',
                                      borderRadius: 'var(--border-radius-sm)',
                                      fontSize: 'var(--font-size-xs)',
                                      backgroundColor: peca.status === 'producao' ? 'var(--color-status-warning)' :
                                                     peca.status === 'pronta' ? 'var(--color-status-success)' :
                                                     'var(--color-status-info)',
                                      color: 'white'
                                    }}>
                                      {peca.status}
                                    </span>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>

                          {/* Testes da Aeronave */}
                          <div style={{ marginBottom: 'var(--space-lg)' }}>
                            <h5 style={{
                              marginTop: 0,
                              marginBottom: 'var(--space-sm)',
                              color: 'var(--color-text-primary)',
                              fontSize: 'var(--font-size-md)'
                            }}>
                              🧪 Testes ({Array.isArray(relatorio.testes) ? relatorio.testes.length : 0})
                            </h5>
                            {(!relatorio.testes || !Array.isArray(relatorio.testes) || relatorio.testes.length === 0) ? (
                              <p style={{ color: 'var(--color-text-secondary)', fontStyle: 'italic', margin: 0 }}>
                                Nenhum teste cadastrado para esta aeronave.
                              </p>
                            ) : (
                              <div style={{ display: 'grid', gap: 'var(--space-sm)' }}>
                                {relatorio.testes.map((teste) => (
                                  <div key={teste.id} style={{
                                    padding: 'var(--space-sm)',
                                    backgroundColor: 'var(--color-background)',
                                    border: '1px solid var(--color-border)',
                                    borderRadius: 'var(--border-radius-sm)',
                                    borderLeft: `4px solid ${teste.status === 'aprovado' ? 'var(--color-status-success)' : 'var(--color-status-error)'}`,
                                    display: 'flex',
                                    justifyContent: 'space-between',
                                    alignItems: 'center'
                                  }}>
                                    <div>
                                      <div style={{
                                        fontWeight: 'bold',
                                        fontSize: 'var(--font-size-sm)',
                                        color: 'var(--color-text-primary)'
                                      }}>
                                        {teste.tipo === 'eletrico' ? 'Elétrico' :
                                         teste.tipo === 'hidraulico' ? 'Hidráulico' :
                                         teste.tipo === 'aerodinamico' ? 'Aerodinâmico' :
                                         teste.tipo}
                                      </div>
                                    </div>
                                    <span style={{
                                      padding: '2px 8px',
                                      borderRadius: 'var(--border-radius-sm)',
                                      fontSize: 'var(--font-size-xs)',
                                      backgroundColor: teste.status === 'aprovado' ? 'var(--color-status-success)' : 'var(--color-status-error)',
                                      color: 'white'
                                    }}>
                                      {teste.status}
                                    </span>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>

                          {/* Etapas da Aeronave */}
                          <div>
                            <h5 style={{
                              marginTop: 0,
                              marginBottom: 'var(--space-sm)',
                              color: 'var(--color-text-primary)',
                              fontSize: 'var(--font-size-md)'
                            }}>
                              📊 Etapas ({relatorio.etapas?.length || 0})
                            </h5>
                            {(!relatorio.etapas || relatorio.etapas.length === 0) ? (
                              <p style={{ color: 'var(--color-text-secondary)', fontStyle: 'italic', margin: 0 }}>
                                Nenhuma etapa cadastrada para esta aeronave.
                              </p>
                            ) : (
                              <div style={{ display: 'grid', gap: 'var(--space-sm)' }}>
                                {relatorio.etapas.map((etapa) => (
                                  <div key={etapa.id} style={{
                                    padding: 'var(--space-sm)',
                                    backgroundColor: 'var(--color-background)',
                                    border: '1px solid var(--color-border)',
                                    borderRadius: 'var(--border-radius-sm)'
                                  }}>
                                    <div style={{
                                      fontWeight: 'bold',
                                      fontSize: 'var(--font-size-sm)',
                                      color: 'var(--color-text-primary)',
                                      marginBottom: 'var(--space-xs)'
                                    }}>
                                      {etapa.nome}
                                    </div>
                                    <div style={{
                                      fontSize: 'var(--font-size-xs)',
                                      color: 'var(--color-text-secondary)',
                                      marginBottom: 'var(--space-xs)'
                                    }}>
                                      Prazo: {new Date(etapa.prazo).toLocaleDateString()} •
                                      Funcionários: {etapa.funcionarios.length}
                                    </div>
                                    <div style={{ display: 'flex', gap: 'var(--space-xs)', flexWrap: 'wrap' }}>
                                      <span style={{
                                        padding: '2px 8px',
                                        borderRadius: 'var(--border-radius-sm)',
                                        fontSize: 'var(--font-size-xs)',
                                        backgroundColor: etapa.status === 'pendente' ? 'var(--color-status-warning)' :
                                                       etapa.status === 'em_progresso' ? 'var(--color-status-info)' :
                                                       'var(--color-status-success)',
                                        color: 'white'
                                      }}>
                                        {etapa.status}
                                      </span>
                                      {etapa.funcionarios.slice(0, 3).map((funcionario) => (
                                        <span key={funcionario.id} style={{
                                          padding: '2px 6px',
                                          borderRadius: 'var(--border-radius-sm)',
                                          fontSize: 'var(--font-size-xs)',
                                          backgroundColor: 'var(--color-background-tertiary)',
                                          color: 'var(--color-text-secondary)'
                                        }}>
                                          {funcionario.nome}
                                        </span>
                                      ))}
                                      {etapa.funcionarios.length > 3 && (
                                        <span style={{
                                          padding: '2px 6px',
                                          borderRadius: 'var(--border-radius-sm)',
                                          fontSize: 'var(--font-size-xs)',
                                          backgroundColor: 'var(--color-background-tertiary)',
                                          color: 'var(--color-text-secondary)'
                                        }}>
                                          +{etapa.funcionarios.length - 3}
                                        </span>
                                      )}
                                    </div>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>

                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="card-actions">
            <button
              onClick={() => navigate("/relatoriomodelo")}
              className="btn btn-primary"
            >
              Novo Relatório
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
                Tem certeza que deseja excluir este relatório? Esta ação não pode ser desfeita.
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
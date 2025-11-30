import express from 'express';
import cors from 'cors';
import { PrismaClient } from '@prisma/client';

const app = express();
const prisma = new PrismaClient();

// Middleware
app.use(cors());
app.use(express.json());

// Rotas da API

// Funcionários
app.get('/api/funcionarios', async (req, res) => {
  try {
    const funcionarios = await prisma.funcionario.findMany({
      select: {
        id: true,
        nome: true,
        telefone: true,
        endereco: true,
        login: true,
        senha: true,
        cargo: true
      }
    });
    res.json(funcionarios);
  } catch (error) {
    console.error('Erro ao buscar funcionários:', error);
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/funcionarios', async (req, res) => {
  try {
    const funcionario = await prisma.funcionario.create({
      data: req.body
    });
    res.json(funcionario);
  } catch (error) {
    console.error('Erro ao criar funcionário:', error);
    res.status(500).json({ error: error.message });
  }
});

app.put('/api/funcionarios', async (req, res) => {
  try {
    const { id, ...data } = req.body;
    const funcionario = await prisma.funcionario.update({
      where: { id: id },
      data: data
    });
    res.json(funcionario);
  } catch (error) {
    console.error('Erro ao atualizar funcionário:', error);
    res.status(500).json({ error: error.message });
  }
});

app.delete('/api/funcionarios/:id', async (req, res) => {
  try {
    const { id } = req.params;
    await prisma.funcionario.delete({
      where: { id: parseInt(id) }
    });
    res.json({ message: 'Funcionário excluído com sucesso' });
  } catch (error) {
    console.error('Erro ao excluir funcionário:', error);
    res.status(500).json({ error: error.message });
  }
});

// Aeronaves
app.get('/api/aeronaves', async (req, res) => {
  try {
    const aeronaves = await prisma.aeronave.findMany({
      select: {
        id: true,
        modelo: true,
        tipo: true,
        capacidade: true
      }
    });
    res.json(aeronaves);
  } catch (error) {
    console.error('Erro ao buscar aeronaves:', error);
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/aeronaves', async (req, res) => {
  try {
    const aeronave = await prisma.aeronave.create({
      data: req.body
    });
    res.json(aeronave);
  } catch (error) {
    console.error('Erro ao criar aeronave:', error);
    res.status(500).json({ error: error.message });
  }
});

app.delete('/api/aeronaves/:id', async (req, res) => {
  try {
    const { id } = req.params;
    await prisma.aeronave.delete({
      where: { id: parseInt(id) }
    });
    res.json({ message: 'Aeronave excluída com sucesso' });
  } catch (error) {
    console.error('Erro ao excluir aeronave:', error);
    res.status(500).json({ error: error.message });
  }
});

// Aeronaves para selects (apenas id e modelo)
app.get('/api/aeronaves-select', async (req, res) => {
  try {
    const aeronaves = await prisma.aeronave.findMany({
      select: {
        id: true,
        modelo: true
      }
    });
    res.json(aeronaves);
  } catch (error) {
    console.error('Erro ao buscar aeronaves para select:', error);
    res.status(500).json({ error: error.message });
  }
});

// Peças
app.get('/api/pecas', async (req, res) => {
  try {
    const { aeronaveId } = req.query;
    const whereClause = aeronaveId ? { aeronaveId: parseInt(aeronaveId) } : {};

    const pecas = await prisma.peca.findMany({
      where: whereClause,
      select: {
        id: true,
        nome: true,
        tipoPeca: true,
        fornecedor: true,
        status: true,
        aeronave: {
          select: {
            modelo: true
          }
        }
      }
    });
    res.json(pecas);
  } catch (error) {
    console.error('Erro ao buscar peças:', error);
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/pecas', async (req, res) => {
  try {
    const peca = await prisma.peca.create({
      data: req.body
    });
    res.json(peca);
  } catch (error) {
    console.error('Erro ao criar peça:', error);
    res.status(500).json({ error: error.message });
  }
});

app.delete('/api/pecas/:id', async (req, res) => {
  try {
    const { id } = req.params;
    await prisma.peca.delete({
      where: { id: parseInt(id) }
    });
    res.json({ message: 'Peça excluída com sucesso' });
  } catch (error) {
    console.error('Erro ao excluir peça:', error);
    res.status(500).json({ error: error.message });
  }
});

// Etapas
app.get('/api/etapas', async (req, res) => {
  try {
    const { aeronaveId } = req.query;
    const whereClause = aeronaveId ? { aeronaveId: parseInt(aeronaveId) } : {};

    const etapas = await prisma.etapa.findMany({
      where: whereClause,
      include: {
        aeronave: {
          select: {
            modelo: true
          }
        },
        funcionarios: {
          select: {
            id: true,
            nome: true,
            cargo: true
          }
        }
      }
    });
    res.json(etapas);
  } catch (error) {
    console.error('Erro ao buscar etapas:', error);
    res.status(500).json({ error: error.message });
  }
});

// Buscar etapas por funcionário (apenas etapas onde o funcionário está associado)
app.get('/api/etapas/funcionario/:funcionarioId', async (req, res) => {
  try {
    const { funcionarioId } = req.params;
    const etapas = await prisma.etapa.findMany({
      where: {
        funcionarios: {
          some: {
            id: parseInt(funcionarioId)
          }
        }
      },
      include: {
        aeronave: {
          select: {
            modelo: true
          }
        },
        funcionarios: {
          select: {
            id: true,
            nome: true,
            cargo: true
          }
        }
      }
    });
    res.json(etapas);
  } catch (error) {
    console.error('Erro ao buscar etapas do funcionário:', error);
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/etapas', async (req, res) => {
  try {
    const etapa = await prisma.etapa.create({
      data: req.body
    });
    res.json(etapa);
  } catch (error) {
    console.error('Erro ao criar etapa:', error);
    res.status(500).json({ error: error.message });
  }
});

app.delete('/api/etapas/:id', async (req, res) => {
  try {
    const { id } = req.params;
    await prisma.etapa.delete({
      where: { id: parseInt(id) }
    });
    res.json({ message: 'Etapa excluída com sucesso' });
  } catch (error) {
    console.error('Erro ao excluir etapa:', error);
    res.status(500).json({ error: error.message });
  }
});

// Testes
app.get('/api/testes', async (req, res) => {
  try {
    const { aeronaveId } = req.query;
    console.log('Buscando testes, aeronaveId:', aeronaveId, 'tipo:', typeof aeronaveId);

    let whereClause = {};
    if (aeronaveId) {
      // Aceitar tanto string quanto número
      const parsedId = typeof aeronaveId === 'string' ? parseInt(aeronaveId) : aeronaveId;
      if (!isNaN(parsedId) && parsedId > 0) {
        whereClause = { aeronaveId: parsedId };
        console.log('Filtro aplicado:', whereClause);
      } else {
        console.log('aeronaveId inválido, retornando todos os testes');
      }
    }

    const testes = await prisma.teste.findMany({
      where: whereClause,
      include: {
        aeronave: {
          select: {
            modelo: true
          }
        }
      }
    });

    console.log(`Encontrados ${testes.length} testes para aeronaveId=${aeronaveId}`);
    res.json(testes);
  } catch (error) {
    console.error('Erro ao buscar testes:', error);
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/testes', async (req, res) => {
  try {
    const teste = await prisma.teste.create({
      data: req.body
    });
    res.json(teste);
  } catch (error) {
    console.error('Erro ao criar teste:', error);
    res.status(500).json({ error: error.message });
  }
});

app.delete('/api/testes/:id', async (req, res) => {
  try {
    const { id } = req.params;
    await prisma.teste.delete({
      where: { id: parseInt(id) }
    });
    res.json({ message: 'Teste excluído com sucesso' });
  } catch (error) {
    console.error('Erro ao excluir teste:', error);
    res.status(500).json({ error: error.message });
  }
});

// Relatórios
app.get('/api/relatorios', async (req, res) => {
  try {
    const relatorios = await prisma.relatorio.findMany({
      include: {
        aeronave: {
          select: {
            id: true,
            modelo: true
          }
        }
      }
    });
    res.json(relatorios);
  } catch (error) {
    console.error('Erro ao buscar relatórios:', error);
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/relatorios', async (req, res) => {
  try {
    const relatorio = await prisma.relatorio.create({
      data: req.body
    });
    res.json(relatorio);
  } catch (error) {
    console.error('Erro ao criar relatório:', error);
    res.status(500).json({ error: error.message });
  }
});

app.delete('/api/relatorios/:id', async (req, res) => {
  try {
    const { id } = req.params;
    await prisma.relatorio.delete({
      where: { id: parseInt(id) }
    });
    res.json({ message: 'Relatório excluído com sucesso' });
  } catch (error) {
    console.error('Erro ao excluir relatório:', error);
    res.status(500).json({ error: error.message });
  }
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`🚀 Servidor rodando na porta ${PORT}`);
  console.log(`📊 Banco de dados SQLite: dev.db`);
});

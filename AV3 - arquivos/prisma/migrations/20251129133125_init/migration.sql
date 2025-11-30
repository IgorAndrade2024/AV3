-- CreateTable
CREATE TABLE "Funcionario" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "nome" TEXT NOT NULL,
    "telefone" TEXT NOT NULL,
    "endereco" TEXT NOT NULL,
    "login" TEXT NOT NULL,
    "senha" TEXT NOT NULL,
    "cargo" TEXT NOT NULL DEFAULT 'operador',
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "Aeronave" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "modelo" TEXT NOT NULL,
    "capacidade" INTEGER NOT NULL,
    "alcance" INTEGER NOT NULL,
    "tipo" TEXT NOT NULL DEFAULT 'comercial',
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "Peca" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "nome" TEXT NOT NULL,
    "tipoPeca" TEXT NOT NULL DEFAULT 'nacional',
    "fornecedor" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'producao',
    "aeronaveId" INTEGER NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "Peca_aeronaveId_fkey" FOREIGN KEY ("aeronaveId") REFERENCES "Aeronave" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Etapa" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "nome" TEXT NOT NULL,
    "prazo" DATETIME NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'pendente',
    "aeronaveId" INTEGER NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "Etapa_aeronaveId_fkey" FOREIGN KEY ("aeronaveId") REFERENCES "Aeronave" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Teste" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "tipo" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'reprovado',
    "aeronaveId" INTEGER NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "Teste_aeronaveId_fkey" FOREIGN KEY ("aeronaveId") REFERENCES "Aeronave" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Relatorio" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "cliente" TEXT NOT NULL,
    "dataEntrega" DATETIME NOT NULL,
    "aeronaveId" INTEGER NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "Relatorio_aeronaveId_fkey" FOREIGN KEY ("aeronaveId") REFERENCES "Aeronave" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "_EtapaFuncionarios" (
    "A" INTEGER NOT NULL,
    "B" INTEGER NOT NULL,
    CONSTRAINT "_EtapaFuncionarios_A_fkey" FOREIGN KEY ("A") REFERENCES "Etapa" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "_EtapaFuncionarios_B_fkey" FOREIGN KEY ("B") REFERENCES "Funcionario" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateIndex
CREATE UNIQUE INDEX "Funcionario_login_key" ON "Funcionario"("login");

-- CreateIndex
CREATE UNIQUE INDEX "_EtapaFuncionarios_AB_unique" ON "_EtapaFuncionarios"("A", "B");

-- CreateIndex
CREATE INDEX "_EtapaFuncionarios_B_index" ON "_EtapaFuncionarios"("B");

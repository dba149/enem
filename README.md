<<<<<<< HEAD
# Microdados ENEM 2025

Autora: **Daniela Barreto Araujo**

---

## Ferramentas

| Camada | Ferramenta | Por quê |
|--------|-----------|--------|
| Linguagem | Python 3.10+ | Padrão de mercado em dados |
| Editor | VS Code | IA integrada para autocomplete e chat |
| Manipulação | Pandas | DataFrame em Python |
| SQL analítico | DuckDB | SQL direto em arquivos, sem servidor |


**Tudo gratuito. Tudo na sua máquina.** Você não precisará criar conta em nenhum serviço pago.

---

## Antes de começar

1. Crie uma pasta no seu computador e copie os arquivos
2. PS C:\enem> python -m venv .venv
3. PS C:\enem> .venv\Scripts\Activate.ps1
4. PS C:\enem\backend> pip install -r requirements.txt
5. Instale o Node.js na máquina:

Acesse o site oficial nodejs.org e baixe a versão LTS (Recomendada para a maioria dos usuários).

Siga o instalador padrão ("Next, Next, Finish"). Isso instalará o gerenciador de pacotes npm na sua máquina.

Iniciar o projeto do Dashboard:
No seu terminal, navegue até a pasta onde deseja criar o sistema e crie a estrutura do frontend executando:

Bash
npx create-next-app@latest enem-frontend --typescript --tailwind --eslint
(O instalador fará algumas perguntas na tela, pode confirmar todas com o padrão/Enter).
cd enem-frontend
npm install recharts lucide-react

6. Rodar dois comandos em terminais separados:
Terminal 1 (Backend - Python):
Bash 
cd c:/enem/backend
uvicorn main:app --reload
Terminal 2 (Frontend - React):
Bash
cd c:/enem/enem-frontend
npm run dev

7. Navegador
http://localhost:3000

---

## Estrutura do repositório

```
enem/
├── backend/                            ← pasta do backend
    ├── enem_2025_otimizado.parquet     ← gerado pelo ingestao1.py
    ├── ingestao1.py                    ← script python que deve ser executado uma única vez para gerar o parquet (acima)
    ├── main.py                         ← CÓDIGO API de alta performance utilizando FastAPI e DuckDB
    ├── requirements.txt                ← dependências Python unificadas
    ├── tabela_escola_2025.csv          ← CVS dados do censo com código INEP e nome da escola
├── enem-frontend/                      ← pasta do frontend    
    ├── node_modules/                   ← 
    ├── public/                         ←
    ├── src/                            ←
        ├── app                         ←       
            ├── globals.css             ← padrão       
            ├── layout.tsx              ← padrão 
            ├── page.tsx                ← adaptada para chamar EnemDashboard.tsx                         
        ├── components                  ←    
            ├── EnemDashboard.tsx       ← CÓDIGO DASHBOARD DO FRONTEND     
├── microdados_enem_2025/               ← pasta com documentos e microdados do Enem 2025
    ├── DADOS/                          ← pasta dos dados CSV do Enem 2025
        ├── RESULTADOS_2025.csv         ← csv dos resultados do Enem 2025                   
└── requirements.txt                    ← dependências Python unificadas
```

---

## Python

```bash
# A partir da raiz do repositório
cd backend
pip install -r requirements.txt
```

Recomendado: use um ambiente virtual (`python -m venv .venv && source .venv/bin/activate`) para isolar as dependências.

---

## Datasets

Os microdados do Enem 2025 estão em  dentro de `microdados_enem_2025/DADOS/RESULTADOS_2025.csv`, tendo como fonte oficial o próprio INEP em https://download.inep.gov.br/microdados/microdados_enem_2025.zip. 
O csv com nome e inep das escolas está em `tabela_escola_2025.csv` e tem como fonte o INEP Educacenso. 
=======
# Microdados ENEM 2025

Autora: **Daniela Barreto Araujo**

---

## Ferramentas

| Camada | Ferramenta | Por quê |
|--------|-----------|--------|
| Linguagem | Python 3.10+ | Padrão de mercado em dados |
| Editor | VS Code | IA integrada para autocomplete e chat |
| Manipulação | Pandas | DataFrame em Python |
| SQL analítico | DuckDB | SQL direto em arquivos, sem servidor |


**Tudo gratuito. Tudo na sua máquina.** Você não precisará criar conta em nenhum serviço pago.

---

## Antes de começar

1. Crie uma pasta no seu computador e copie os arquivos
2. PS C:\enem> python -m venv .venv
3. PS C:\enem> .venv\Scripts\Activate.ps1
4. PS C:\enem\backend> pip install -r requirements.txt
5. Instale o Node.js na máquina:

Acesse o site oficial nodejs.org e baixe a versão LTS (Recomendada para a maioria dos usuários).

Siga o instalador padrão ("Next, Next, Finish"). Isso instalará o gerenciador de pacotes npm na sua máquina.

Iniciar o projeto do Dashboard:
No seu terminal, navegue até a pasta onde deseja criar o sistema e crie a estrutura do frontend executando:

Bash
npx create-next-app@latest enem-frontend --typescript --tailwind --eslint
(O instalador fará algumas perguntas na tela, pode confirmar todas com o padrão/Enter).
cd enem-frontend
npm install recharts lucide-react

6. Rodar dois comandos em terminais separados:
Terminal 1 (Backend - Python):
Bash 
cd c:/enem/backend
uvicorn main:app --reload
Terminal 2 (Frontend - React):
Bash
cd c:/enem/enem-frontend
npm run dev

7. Navegador
http://localhost:3000

---

## Estrutura do repositório

```
enem/
├── backend/                            ← pasta do backend
    ├── enem_2025_otimizado.parquet     ← gerado pelo ingestao1.py
    ├── ingestao1.py                    ← script python que deve ser executado uma única vez para gerar o parquet (acima)
    ├── main.py                         ← CÓDIGO API de alta performance utilizando FastAPI e DuckDB
    ├── requirements.txt                ← dependências Python unificadas
    ├── tabela_escola_2025.csv          ← CVS dados do censo com código INEP e nome da escola
├── enem-frontend/                      ← pasta do frontend    
    ├── node_modules/                   ← 
    ├── public/                         ←
    ├── src/                            ←
        ├── app                         ←       
            ├── globals.css             ← padrão       
            ├── layout.tsx              ← padrão 
            ├── page.tsx                ← adaptada para chamar EnemDashboard.tsx                         
        ├── components                  ←    
            ├── EnemDashboard.tsx       ← CÓDIGO DASHBOARD DO FRONTEND     
├── microdados_enem_2025/               ← pasta com documentos e microdados do Enem 2025
    ├── DADOS/                          ← pasta dos dados CSV do Enem 2025
        ├── RESULTADOS_2025.csv         ← csv dos resultados do Enem 2025                   
└── requirements.txt                    ← dependências Python unificadas
```

---

## Python

```bash
# A partir da raiz do repositório
cd backend
pip install -r requirements.txt
```

Recomendado: use um ambiente virtual (`python -m venv .venv && source .venv/bin/activate`) para isolar as dependências.

---

## Datasets

Os microdados do Enem 2025 estão em  dentro de `microdados_enem_2025/DADOS/RESULTADOS_2025.csv`, tendo como fonte oficial o próprio INEP em https://download.inep.gov.br/microdados/microdados_enem_2025.zip. 
O csv com nome e inep das escolas está em `tabela_escola_2025.csv` e tem como fonte o INEP Educacenso. 
>>>>>>> afad66ffef112ac21e6873b805a6663837f81c82

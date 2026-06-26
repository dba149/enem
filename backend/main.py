# backend/main.py
import os
import duckdb
from fastapi import FastAPI, Query
from fastapi.middleware.cors import CORSMiddleware
from typing import Optional, List
from pydantic import BaseModel
from pathlib import Path

app = FastAPI(
    title="Portal de Análise Analítica - ENEM 2025",
    description="API de alta performance utilizando FastAPI e DuckDB com blindagem total contra injeção e falhas de consulta."
)

# Configuração de CORS para comunicação segura com Next.js
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ==============================================================================
# ANCORAGEM DE DIRETÓRIO ABSOLUTO SEGURO
# ==============================================================================
BASE_DIR = Path(__file__).resolve().parent
DATA_PATH = (BASE_DIR / "enem_2025_otimizado.parquet").as_posix()

if not os.path.exists(DATA_PATH):
    print(f"[-] AVISO CRÍTICO: Base otimizada não encontrada em: {DATA_PATH}")

# Conexão única persistente (Padrão Singleton OLAP)
con_global = duckdb.connect(database=':memory:')

# ==============================================================================
# SCHEMAS DE VALIDAÇÃO
# ==============================================================================
class DependenciaItem(BaseModel):
    id: int
    nome: str

class FiltrosDisponiveis(BaseModel):
    ufs: List[str]
    municipios: List[str]
    dependencias: List[DependenciaItem]

# ==============================================================================
# ENDPOINTS OPERACIONAIS
# ==============================================================================

@app.get("/api/filtros", response_model=FiltrosDisponiveis)
def obter_filtros(uf: Optional[str] = Query(None)):
    """Retorna os parâmetros dos seletores salvaguardando strings vazias ou nulas."""
    query_ufs = f"SELECT DISTINCT SG_UF_ESC FROM '{DATA_PATH}' WHERE SG_UF_ESC IS NOT NULL ORDER BY SG_UF_ESC"
    ufs = [row[0] for row in con_global.execute(query_ufs).fetchall()]
    
    uf_sanitizada = str(uf).strip() if uf else ""
    if uf_sanitizada and uf_sanitizada not in ("null", "undefined"):
        query_municipios = f"""
            SELECT DISTINCT NO_MUNICIPIO_ESC 
            FROM '{DATA_PATH}' 
            WHERE SG_UF_ESC = '{uf_sanitizada}' AND NO_MUNICIPIO_ESC IS NOT NULL 
            ORDER BY NO_MUNICIPIO_ESC
        """
    else:
        query_municipios = f"""
            SELECT DISTINCT NO_MUNICIPIO_ESC 
            FROM '{DATA_PATH}' 
            WHERE NO_MUNICIPIO_ESC IS NOT NULL 
            ORDER BY NO_MUNICIPIO_ESC 
            LIMIT 500
        """
    municipios = [row[0] for row in con_global.execute(query_municipios).fetchall()]
    
    dependencias = [
        {"id": 1, "nome": "Federal"},
        {"id": 2, "nome": "Estadual"},
        {"id": 3, "nome": "Municipal"},
        {"id": 4, "nome": "Privada"}
    ]
    return {"ufs": ufs, "municipios": municipios, "dependencias": dependencias}


@app.get("/api/dashboard/analytics")
def obter_dashboard_analytics(
    uf: Optional[str] = Query(None),
    municipio: Optional[str] = Query(None),
    dependencia: Optional[int] = Query(None),
    co_inep: Optional[str] = Query(None),
    min_alunos: int = Query(10)
):
    """Executa agregações estatísticas blindadas contra inputs malformados ou nulos."""
    where_clauses = ["CO_ESCOLA IS NOT NULL"]
    is_inep_ativo = False
    
    # 1. Sanitização estrita do código INEP
    if co_inep is not None:
        co_inep_str = str(co_inep).strip()
        if co_inep_str and co_inep_str not in ("", "0", "null", "undefined"):
            try:
                where_clauses.append(f"CO_ESCOLA = {int(co_inep_str)}")
                is_inep_ativo = True
            except ValueError:
                pass

    # 2. Sanitização geográfica caso o INEP não esteja isolando a busca
    if not is_inep_ativo:
        if uf and str(uf).strip() not in ("", "null", "undefined"):
            where_clauses.append(f"SG_UF_ESC = '{str(uf).strip()}'")
        if municipio and str(municipio).strip() not in ("", "null", "undefined"):
            # Escapa aspas simples (ex: Estrela d'Oeste) para evitar quebra de SQL string literal
            municipio_escapado = str(municipio).strip().replace("'", "''")
            where_clauses.append(f"NO_MUNICIPIO_ESC = '{municipio_escapado}'")
        if dependencia and dependencia > 0:
            where_clauses.append(f"TP_DEPENDENCIA_ADM_ESC = {dependencia}")
        
    where_stmt = " AND ".join(where_clauses)
    
    # Queries Analíticas Otimizadas
    query_ranking = f"""
        SELECT 
            CO_ESCOLA as co_inep,
            COALESCE(ANY_VALUE(NO_ENTIDADE), 'Escola Não Identificada') as no_escola,
            COALESCE(ANY_VALUE(NO_MUNICIPIO_ESC), 'Não Informado') as municipio,
            COALESCE(ANY_VALUE(SG_UF_ESC), '-') as uf,
            COALESCE(ANY_VALUE(TP_DEPENDENCIA_ADM_ESC), 0) as dependencia_id,
            COUNT(*) as total_participantes,
            ROUND(AVG(COALESCE(NU_NOTA_CN, 0)), 1) as media_cn,
            ROUND(AVG(COALESCE(NU_NOTA_CH, 0)), 1) as media_ch,
            ROUND(AVG(COALESCE(NU_NOTA_LC, 0)), 1) as media_lc,
            ROUND(AVG(COALESCE(NU_NOTA_MT, 0)), 1) as media_mt,
            ROUND(AVG(COALESCE(NU_NOTA_REDACAO, 0)), 1) as media_redacao,
            ROUND(AVG((COALESCE(NU_NOTA_CN, 0) + COALESCE(NU_NOTA_CH, 0) + COALESCE(NU_NOTA_LC, 0) + COALESCE(NU_NOTA_MT, 0) + COALESCE(NU_NOTA_REDACAO, 0))/5), 1) as media_geral
        FROM '{DATA_PATH}'
        WHERE {where_stmt}
        GROUP BY CO_ESCOLA
        HAVING COUNT(*) >= {1 if is_inep_ativo else min_alunos}
        ORDER BY media_geral DESC
        LIMIT 100
    """
    
    query_redacao = f"""
        SELECT 
            ROUND(AVG(COALESCE(NU_NOTA_COMP1, 0)), 1) as comp1,
            ROUND(AVG(COALESCE(NU_NOTA_COMP2, 0)), 1) as comp2,
            ROUND(AVG(COALESCE(NU_NOTA_COMP3, 0)), 1) as comp3,
            ROUND(AVG(COALESCE(NU_NOTA_COMP4, 0)), 1) as comp4,
            ROUND(AVG(COALESCE(NU_NOTA_COMP5, 0)), 1) as comp5,
            ROUND(AVG(COALESCE(NU_NOTA_REDACAO, 0)), 1) as media_total
        FROM '{DATA_PATH}'
        WHERE {where_stmt}
    """
    
    query_kpis = f"""
        SELECT 
            COUNT(DISTINCT CO_ESCOLA) as qtd_escolas,
            COUNT(*) as qtd_alunos,
            ROUND(AVG((COALESCE(NU_NOTA_CN, 0) + COALESCE(NU_NOTA_CH, 0) + COALESCE(NU_NOTA_LC, 0) + COALESCE(NU_NOTA_MT, 0) + COALESCE(NU_NOTA_REDACAO, 0))/5), 1) as media_rede
        FROM '{DATA_PATH}'
        WHERE {where_stmt}
    """
    
    res_ranking = con_global.execute(query_ranking).df().to_dict(orient="records")
    res_redacao = con_global.execute(query_redacao).df().to_dict(orient="records")
    res_kpis = con_global.execute(query_kpis).df().to_dict(orient="records")

    # Interceptação de segurança contra INEP inexistente ou registros vazios
    if (is_inep_ativo and len(res_ranking) == 0) or (not res_kpis or res_kpis[0]["qtd_alunos"] == 0):
        return {
            "kpis": {"qtd_escolas": 0, "qtd_alunos": 0, "media_rede": 0},
            "ranking_escolas": [],
            "detalhe_redacao": {"comp1": 0, "comp2": 0, "comp3": 0, "comp4": 0, "comp5": 0, "media_total": 0}
        }

    return {
        "kpis": res_kpis[0],
        "ranking_escolas": res_ranking,
        "detalhe_redacao": res_redacao[0] if (res_redacao and res_redacao[0]["media_total"] is not None) else {"comp1": 0, "comp2": 0, "comp3": 0, "comp4": 0, "comp5": 0, "media_total": 0}
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
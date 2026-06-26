# ingestao.py
import pandas as pd
import os

def otimizar_base_enem_com_nomes():
    print("Iniciando enriquecimento e otimização dos microdados...")
    
    # Caminhos dos arquivos
    caminho_resultados = "../microdados_enem_2025/DADOS/RESULTADOS_2025.csv"
    caminho_escolas = "tabela_escola_2025.csv"
    
    if not os.path.exists(caminho_resultados) or not os.path.exists(caminho_escolas):
        raise FileNotFoundError("Certifique-se de que ambos os arquivos (.csv) estão nos caminhos corretos.")
        
    colunas_foco = [
        'CO_ESCOLA', 'NO_MUNICIPIO_ESC', 'SG_UF_ESC', 'TP_DEPENDENCIA_ADM_ESC',
        'NU_NOTA_CN', 'NU_NOTA_CH', 'NU_NOTA_LC', 'NU_NOTA_MT',
        'NU_NOTA_REDACAO', 'NU_NOTA_COMP1', 'NU_NOTA_COMP2', 
        'NU_NOTA_COMP3', 'NU_NOTA_COMP4', 'NU_NOTA_COMP5'
    ]
    
    # 1. Carrega Resultados do ENEM
    df_enem = pd.read_csv(caminho_resultados, usecols=colunas_foco, sep=";", encoding="latin-1")
    
    # 2. Carrega Cadastro de Escolas (Mapeamento INEP)
    df_cadastro = pd.read_csv(caminho_escolas, usecols=['CO_ENTIDADE', 'NO_ENTIDADE'], 
                              encoding="latin-1", sep=";") # ajuste o sep se for ';'
    
    # 3. Executa o JOIN na memória antes de converter para Parquet
    print("Executando JOIN de acoplamento dos nomes das instituições...")
    df_consolidado = pd.merge(
        df_enem, 
        df_cadastro, 
        left_on='CO_ESCOLA', 
        right_on='CO_ENTIDADE', 
        how='left'
    )
    
    # Preenche escolas sem nome mapeado para manter a integridade visual
    df_consolidado['NO_ENTIDADE'] = df_consolidado['NO_ENTIDADE'].fillna("Escola Sem Nome Mapeado")
    
    # Salva o arquivo final otimizado
    df_consolidado.to_parquet("enem_2025_otimizado.parquet", compression="snappy", index=False)
    print("Sucesso! Base consolidada com nomes gerada em 'enem_2025_otimizado.parquet'.")

if __name__ == "__main__":
    otimizar_base_enem_com_nomes()
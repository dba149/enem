// src/components/EnemDashboard.tsx
import React, { useState, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar } from 'recharts';
import { Filter, Award, BookOpen, Users, Building, Percent } from 'lucide-react';

export default function EnemDashboard() {
  const [filtros, setFiltros] = useState({ ufs: [], municipios: [], dependencias: [] });
  const [selectedUf, setSelectedUf] = useState('');
  const [selectedMunicipio, setSelectedMunicipio] = useState('');
  const [selectedDependencia, setSelectedDependencia] = useState('');
  
  const [inepInput, setInepInput] = useState('');
  const [selectedInep, setSelectedInep] = useState('');
  
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<any>(null);

  // Debounce operacional do input INEP para amortecer requisições concorrentes
  useEffect(() => {
    const handler = setTimeout(() => {
      setSelectedInep(inepInput.trim());
    }, 500);
    return () => clearTimeout(handler);
  }, [inepInput]);

  // Sincronização assíncrona do filtro geográfico em cascata
  useEffect(() => {
    let urlFiltros = 'http://localhost:8000/api/filtros';
    if (selectedUf) urlFiltros += `?uf=${selectedUf}`;

    fetch(urlFiltros)
      .then(res => res.json())
      .then(data => {
        setFiltros(prev => ({
          ...prev,
          ufs: data.ufs?.length > 0 ? data.ufs : prev.ufs,
          municipios: data.municipios || [],
          dependencias: data.dependencias || []
        }));
      })
      .catch(err => console.error("Falha ao recuperar metadados de filtros:", err));
  }, [selectedUf]);

  // Consumo reativo dos dados analíticos estruturados
  useEffect(() => {
    setLoading(true);
    let url = `http://localhost:8000/api/dashboard/analytics?`;
    
    if (selectedInep) url += `co_inep=${selectedInep}&`;
    if (selectedUf) url += `uf=${selectedUf}&`;
    if (selectedMunicipio) url += `municipio=${selectedMunicipio}&`;
    if (selectedDependencia) url += `dependencia=${selectedDependencia}&`;

    fetch(url)
      .then(res => res.json())
      .then(resData => {
        setData(resData);
        setLoading(false);
      })
      .catch(err => {
        console.error("Falha na requisição analítica principal:", err);
        setLoading(false);
      });
  }, [selectedUf, selectedMunicipio, selectedDependencia, selectedInep]);

  if (loading || !data) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-slate-900 text-white">
        <div className="text-center space-y-4">
          <div className="h-12 w-12 animate-spin rounded-full border-4 border-cyan-500 border-t-transparent mx-auto"></div>
          <p className="text-lg font-semibold tracking-wide">Processando microdados analíticos...</p>
        </div>
      </div>
    );
  }

  // Cláusula de barreira defensiva contra divisões por zero ou nulos
  const divisor = data?.ranking_escolas?.length || 0;
  const possuiEscolas = divisor > 0;

  const dataEixos = [
    { name: 'Matemática', Média: possuiEscolas ? data.ranking_escolas.reduce((acc: number, curr: any) => acc + (Number(curr.media_mt) || 0), 0) / divisor : 0 },
    { name: 'Ciências Natureza', Média: possuiEscolas ? data.ranking_escolas.reduce((acc: number, curr: any) => acc + (Number(curr.media_cn) || 0), 0) / divisor : 0 },
    { name: 'Ciências Humanas', Média: possuiEscolas ? data.ranking_escolas.reduce((acc: number, curr: any) => acc + (Number(curr.media_ch) || 0), 0) / divisor : 0 },
    { name: 'Linguagens', Média: possuiEscolas ? data.ranking_escolas.reduce((acc: number, curr: any) => acc + (Number(curr.media_lc) || 0), 0) / divisor : 0 },
  ];

  const dataRedacaoRadar = [
    { subject: 'Gramática (C1)', A: Number(data?.detalhe_redacao?.comp1) || 0, fullMark: 200 },
    { subject: 'Tema/Repertório (C2)', A: Number(data?.detalhe_redacao?.comp2) || 0, fullMark: 200 },
    { subject: 'Argumentação (C3)', A: Number(data?.detalhe_redacao?.comp3) || 0, fullMark: 200 },
    { subject: 'Coesão (C4)', A: Number(data?.detalhe_redacao?.comp4) || 0, fullMark: 200 },
    { subject: 'Proposta Intervenção (C5)', A: Number(data?.detalhe_redacao?.comp5) || 0, fullMark: 200 },
  ];

  const getDependenciaLabel = (id: number) => {
    const labels: { [key: number]: string } = { 1: "Federal", 2: "Estadual", 3: "Municipal", 4: "Privada" };
    return labels[id] || "Não Informado";
  };

  return (
    <div className="min-h-screen bg-slate-950 p-8 text-slate-100 font-sans">
      <header className="mb-8 flex flex-col justify-between gap-4 border-b border-slate-800 pb-6 md:flex-row md:items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight bg-gradient-to-r from-cyan-400 to-blue-500 bg-clip-text text-transparent">
            Plataforma Analytics ENEM 2025
          </h1>
          <p className="text-sm text-slate-400 mt-1">Análise de Performance Institucional e Diagnóstico de Proficiência Escolar</p>
        </div>
        <div className="text-xs text-slate-500 bg-slate-900 border border-slate-800 p-2 rounded-md font-mono">
          Engine Analítica: FastAPI + DuckDB (Null-Safe)
        </div>
      </header>

      {/* Painel de Filtros */}
      <section className="mb-8 grid grid-cols-1 gap-4 rounded-xl border border-slate-800 bg-slate-900/50 p-6 backdrop-blur-md sm:grid-cols-2 lg:grid-cols-4">
        <div className="space-y-2">
          <label className="text-xs font-semibold uppercase tracking-wider text-slate-400 flex items-center gap-2">
            <Filter className="h-3 w-3 text-cyan-400" /> Estado (UF)
          </label>
          <select 
            value={selectedUf} 
            onChange={(e) => { setSelectedUf(e.target.value); setSelectedMunicipio(''); }}
            className="w-full rounded-lg border border-slate-700 bg-slate-950 p-2.5 text-sm text-slate-200 outline-none focus:border-cyan-500 transition-colors"
          >
            <option value="">Todas as UFs</option>
            {filtros.ufs?.map((uf) => <option key={uf} value={uf}>{uf}</option>)}
          </select>
        </div>

        <div className="space-y-2">
          <label className="text-xs font-semibold uppercase tracking-wider text-slate-400 flex items-center gap-2">
            <Building className="h-3 w-3 text-cyan-400" /> Município da Escola
          </label>
          <select 
            value={selectedMunicipio} 
            onChange={(e) => setSelectedMunicipio(e.target.value)}
            className="w-full rounded-lg border border-slate-700 bg-slate-950 p-2.5 text-sm text-slate-200 outline-none focus:border-cyan-500 transition-colors"
          >
            <option value="">Todos os Municípios</option>
            {filtros.municipios?.map((m) => <option key={m} value={m}>{m}</option>)}
          </select>
        </div>

        <div className="space-y-2">
          <label className="text-xs font-semibold uppercase tracking-wider text-slate-400 flex items-center gap-2">
            <Users className="h-3 w-3 text-cyan-400" /> Dependência Administrativa
          </label>
          <select 
            value={selectedDependencia} 
            onChange={(e) => setSelectedDependencia(e.target.value)}
            className="w-full rounded-lg border border-slate-700 bg-slate-950 p-2.5 text-sm text-slate-200 outline-none focus:border-cyan-500 transition-colors"
          >
            <option value="">Todas as Dependências</option>
            {filtros.dependencias?.map((dep: any) => <option key={dep.id} value={dep.id}>{dep.nome}</option>)}
          </select>
        </div>

        <div className="space-y-2">
          <label className="text-xs font-semibold uppercase tracking-wider text-slate-400 flex items-center gap-2">
            <Filter className="h-3 w-3 text-cyan-400" /> Localizar Código INEP
          </label>
          <input 
            type="number"
            placeholder="Digite o código INEP..."
            value={inepInput}
            onChange={(e) => setInepInput(e.target.value)}
            className="w-full rounded-lg border border-slate-700 bg-slate-950 p-2.5 text-sm text-slate-200 outline-none focus:border-cyan-500 transition-colors placeholder:text-slate-600"
          />
        </div>
      </section>

      {/* KPIs Consolidados */}
      <section className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-800 bg-slate-900 p-6 flex items-center justify-between">
          <div>
            <p className="text-sm text-slate-400 font-medium">Média Geral do Recorte</p>
            <h3 className="text-3xl font-bold text-cyan-400 mt-1">{data?.kpis?.media_rede || 0}</h3>
          </div>
          <Award className="h-10 w-10 text-cyan-500/30" />
        </div>
        <div className="rounded-xl border border-slate-800 bg-slate-900 p-6 flex items-center justify-between">
          <div>
            <p className="text-sm text-slate-400 font-medium">Escolas Mapeadas</p>
            <h3 className="text-3xl font-bold text-blue-400 mt-1">{data?.kpis?.qtd_escolas || 0}</h3>
          </div>
          <Building className="h-10 w-10 text-blue-500/30" />
        </div>
        <div className="rounded-xl border border-slate-800 bg-slate-900 p-6 flex items-center justify-between">
          <div>
            <p className="text-sm text-slate-400 font-medium">Total de Alunos Avaliados</p>
            <h3 className="text-3xl font-bold text-indigo-400 mt-1">{data?.kpis?.qtd_alunos || 0}</h3>
          </div>
          <Users className="h-10 w-10 text-indigo-500/30" />
        </div>
      </section>

      {/* Renderização Condicional Interceptadora de Registro Vazio */}
      {!possuiEscolas ? (
        <div className="mt-8 rounded-xl border border-dashed border-slate-800 bg-slate-900/20 p-16 text-center backdrop-blur-md">
          <Building className="h-12 w-12 text-slate-600 mx-auto mb-4 animate-pulse" />
          <h3 className="text-xl font-bold text-slate-300">Nenhum Registro Localizado</h3>
          <p className="text-sm text-slate-500 mt-2 max-w-md mx-auto">
            A combinação de filtros ou o código INEP informado não gerou correspondências com a base de resultados do ENEM 2025 (Verifique os critérios ou amostragem mínima).
          </p>
          <button 
            onClick={() => { setInepInput(''); setSelectedUf(''); setSelectedMunicipio(''); setSelectedDependencia(''); }} 
            className="mt-6 rounded-lg bg-slate-800 hover:bg-slate-700 px-4 py-2 text-xs font-semibold text-slate-300 transition-colors"
          >
            Redefinir Todos os Filtros
          </button>
        </div>
      ) : (
        <>
          {/* Blocos Gráficos */}
          <section className="mb-8 grid grid-cols-1 gap-6 lg:grid-cols-2">
            <div className="rounded-xl border border-slate-800 bg-slate-900 p-6">
              <h2 className="text-lg font-bold text-slate-200 mb-4 flex items-center gap-2">
                <BookOpen className="h-5 w-5 text-cyan-400" /> Desempenho por Competências da Redação
              </h2>
              <div className="flex justify-center h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <RadarChart cx="50%" cy="50%" radius="70%" data={dataRedacaoRadar}>
                    <PolarGrid stroke="#334155" />
                    <PolarAngleAxis dataKey="subject" tick={{ fill: '#94a3b8', fontSize: 12 }} />
                    <PolarRadiusAxis angle={30} domain={[0, 200]} tick={{ fill: '#64748b' }} />
                    <Radar name="Média Redação" dataKey="A" stroke="#06b6d4" fill="#06b6d4" fillOpacity={0.3} />
                    <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', color: '#f8fafc' }} />
                  </RadarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-900 p-6">
              <h2 className="text-lg font-bold text-slate-200 mb-4 flex items-center gap-2">
                <Percent className="h-5 w-5 text-blue-400" /> Média Comparativa por Eixo do Conhecimento
              </h2>
              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={dataEixos} margin={{ top: 20, right: 30, left: 0, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                    <XAxis dataKey="name" tick={{ fill: '#94a3b8' }} />
                    <YAxis domain={[400, 800]} tick={{ fill: '#94a3b8' }} />
                    <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', color: '#f8fafc' }} />
                    <Bar dataKey="Média" fill="#3b82f6" radius={[4, 4, 0, 0]} barSize={50} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </section>

          {/* Grid de Rankings Institucionais */}
          <section className="rounded-xl border border-slate-800 bg-slate-900 overflow-hidden shadow-2xl">
            <div className="p-6 border-b border-slate-800">
              <h2 className="text-xl font-bold text-slate-200">Ranking do Desempenho por Escola</h2>
              <p className="text-xs text-slate-400 mt-1">Exibindo as melhores instituições conforme os filtros aplicados.</p>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-950/60 border-b border-slate-800 text-xs font-semibold uppercase tracking-wider text-slate-400">
                    <th className="p-4 text-center">Posição</th>
                    <th className="p-4">Instituição / Código INEP</th>
                    <th className="p-4">Município/UF</th>
                    <th className="p-4">Dependência</th>
                    <th className="p-4 text-center">Nº Alunos</th>
                    <th className="p-4 text-center">Matemática</th>
                    <th className="p-4 text-center">Redação</th>
                    <th className="p-4 text-center bg-cyan-950/20 text-cyan-400">Nota Geral (Média)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-850 text-sm text-slate-300">
                  {data.ranking_escolas.map((escola: any, index: number) => (
                    <tr key={escola.co_inep} className="hover:bg-slate-800/40 transition-colors">
                      <td className="p-4 text-center font-bold">
                        {selectedInep ? (
                          <span className="text-slate-500 font-normal text-xs">Filtro ID</span>
                        ) : (
                          <>
                            {index === 0 && <span className="text-amber-400">🥇 1º</span>}
                            {index === 1 && <span className="text-slate-400">🥈 2º</span>}
                            {index === 2 && <span className="text-amber-700">🥉 3º</span>}
                            {index > 2 && `${index + 1}º`}
                          </>
                        )}
                      </td>
                      <td className="p-4">
                        <span className="font-semibold text-slate-100 block max-w-xs truncate" title={escola.no_escola}>
                          {escola.no_escola}
                        </span>
                        <span className="font-mono text-xs text-slate-500 block mt-0.5">INEP: {escola.co_inep}</span>
                      </td>
                      <td className="p-4">
                        <span className="font-medium text-slate-200">{escola.municipio}</span>
                        <span className="text-xs text-slate-500 block">{escola.uf}</span>
                      </td>
                      <td className="p-4">
                        <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                          escola.dependencia_id === 4 ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-blue-500/10 text-blue-400 border border-blue-500/20'
                        }`}>
                          {getDependenciaLabel(escola.dependencia_id)}
                        </span>
                      </td>
                      <td className="p-4 text-center font-semibold text-slate-400">{escola.total_participantes}</td>
                      <td className="p-4 text-center text-slate-300">{escola.media_mt}</td>
                      <td className="p-4 text-center text-slate-300">{escola.media_redacao}</td>
                      <td className="p-4 text-center font-bold bg-cyan-950/10 text-cyan-400">{escola.media_geral}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}
    </div>
  );
}
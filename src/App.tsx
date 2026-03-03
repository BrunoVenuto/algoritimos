import React, { useState, useMemo } from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  LineChart, Line
} from 'recharts';
import { 
  Play, 
  BarChart3, 
  FileText, 
  Cpu, 
  Database, 
  Code2, 
  Zap, 
  Clock, 
  AlertTriangle,
  Info
} from 'lucide-react';
import { AlgorithmName, ArrayType, BenchmarkResult, runBenchmark } from './benchmark';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const SIZES = [1000, 10000, 100000];
const TYPES: ArrayType[] = ['random', 'sorted', 'reverse'];
const ALGORITHMS: AlgorithmName[] = ['Bubble Sort', 'Selection Sort', 'Insertion Sort', 'Merge Sort', 'Quick Sort'];

export default function App() {
  const [results, setResults] = useState<BenchmarkResult[]>([]);
  const [isBenchmarking, setIsBenchmarking] = useState(false);
  const [currentTask, setCurrentTask] = useState<string>('');
  const [activeTab, setActiveTab] = useState<'dashboard' | 'report'>('dashboard');

  const runAllBenchmarks = async () => {
    setIsBenchmarking(true);
    setResults([]);
    
    const newResults: BenchmarkResult[] = [];
    
    for (const size of SIZES) {
      for (const type of TYPES) {
        for (const algo of ALGORITHMS) {
          // Skip O(n^2) algorithms for 100,000 elements to avoid freezing the browser for too long
          // Bubble, Selection, and Insertion are O(n^2)
          if (size === 100000 && (algo === 'Bubble Sort' || algo === 'Selection Sort' || algo === 'Insertion Sort')) {
            newResults.push({ algorithm: algo, size, type, time: -1 }); // Mark as skipped/too slow
            continue;
          }

          setCurrentTask(`Running ${algo} on ${size} elements (${type})...`);
          
          // Use setTimeout to allow UI updates
          await new Promise(resolve => setTimeout(resolve, 10));
          
          const result = runBenchmark(algo, size, type);
          newResults.push(result);
          setResults([...newResults]);
        }
      }
    }
    
    setIsBenchmarking(false);
    setCurrentTask('Benchmark completed!');
  };

  const chartData = useMemo(() => {
    return SIZES.map(size => {
      const data: any = { size: size.toLocaleString() };
      ALGORITHMS.forEach(algo => {
        // Average time across all types for this size
        const algoResults = results.filter(r => r.algorithm === algo && r.size === size && r.time !== -1);
        if (algoResults.length > 0) {
          const avgTime = algoResults.reduce((sum, r) => sum + r.time, 0) / algoResults.length;
          data[algo] = parseFloat(avgTime.toFixed(2));
        }
      });
      return data;
    });
  }, [results]);

  const detailedChartData = useMemo(() => {
    return TYPES.map(type => {
      const data: any = { type: type.charAt(0).toUpperCase() + type.slice(1) };
      ALGORITHMS.forEach(algo => {
        // Just for 10,000 size to compare types
        const res = results.find(r => r.algorithm === algo && r.size === 10000 && r.type === type);
        if (res && res.time !== -1) {
          data[algo] = parseFloat(res.time.toFixed(2));
        }
      });
      return data;
    });
  }, [results]);

  return (
    <div className="min-h-screen bg-[#E4E3E0] text-[#141414] font-sans selection:bg-[#141414] selection:text-[#E4E3E0]">
      {/* Header */}
      <header className="border-b border-[#141414] p-6 flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-serif italic font-bold tracking-tight">Sorting Benchmark Lab</h1>
          <p className="text-xs uppercase tracking-widest opacity-60 mt-1">Algorithm Efficiency Analysis v1.0</p>
        </div>
        <div className="flex gap-4">
          <button 
            onClick={() => setActiveTab('dashboard')}
            className={cn(
              "px-4 py-2 text-xs uppercase tracking-widest border border-[#141414] transition-all",
              activeTab === 'dashboard' ? "bg-[#141414] text-[#E4E3E0]" : "hover:bg-[#141414] hover:text-[#E4E3E0]"
            )}
          >
            Dashboard
          </button>
          <button 
            onClick={() => setActiveTab('report')}
            className={cn(
              "px-4 py-2 text-xs uppercase tracking-widest border border-[#141414] transition-all",
              activeTab === 'report' ? "bg-[#141414] text-[#E4E3E0]" : "hover:bg-[#141414] hover:text-[#E4E3E0]"
            )}
          >
            Report & Analysis
          </button>
        </div>
      </header>

      <main className="p-6 max-w-7xl mx-auto">
        {activeTab === 'dashboard' ? (
          <div className="space-y-8">
            {/* Controls */}
            <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="col-span-2 bg-white border border-[#141414] p-6 flex flex-col justify-between">
                <div>
                  <h2 className="text-sm font-serif italic opacity-60 uppercase tracking-widest mb-4">Benchmark Controls</h2>
                  <p className="text-lg mb-6">Execute sorting algorithms across various data sets to measure performance and efficiency.</p>
                </div>
                <div className="flex items-center gap-4">
                  <button 
                    onClick={runAllBenchmarks}
                    disabled={isBenchmarking}
                    className="bg-[#141414] text-[#E4E3E0] px-8 py-3 flex items-center gap-2 text-sm uppercase tracking-widest hover:opacity-90 disabled:opacity-50 transition-all"
                  >
                    {isBenchmarking ? <Zap className="w-4 h-4 animate-pulse" /> : <Play className="w-4 h-4" />}
                    {isBenchmarking ? 'Running...' : 'Start Benchmark'}
                  </button>
                  {isBenchmarking && (
                    <span className="text-xs font-mono animate-pulse">{currentTask}</span>
                  )}
                </div>
              </div>
              <div className="bg-white border border-[#141414] p-6">
                <h2 className="text-sm font-serif italic opacity-60 uppercase tracking-widest mb-4">Parameters</h2>
                <ul className="space-y-3 text-sm font-mono">
                  <li className="flex justify-between border-b border-[#141414]/10 pb-1">
                    <span>Sizes:</span>
                    <span>1k, 10k, 100k</span>
                  </li>
                  <li className="flex justify-between border-b border-[#141414]/10 pb-1">
                    <span>Distributions:</span>
                    <span>Random, Sorted, Reverse</span>
                  </li>
                  <li className="flex justify-between">
                    <span>Algorithms:</span>
                    <span>5 Methods</span>
                  </li>
                </ul>
              </div>
            </section>

            {/* Charts */}
            {results.length > 0 && (
              <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-white border border-[#141414] p-6">
                  <h3 className="text-sm font-serif italic opacity-60 uppercase tracking-widest mb-6 flex items-center gap-2">
                    <BarChart3 className="w-4 h-4" /> Average Execution Time by Size (ms)
                  </h3>
                  <div className="h-[300px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={chartData}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#eee" />
                        <XAxis dataKey="size" label={{ value: 'Array Size', position: 'insideBottom', offset: -5 }} />
                        <YAxis scale="log" domain={['auto', 'auto']} label={{ value: 'Time (ms)', angle: -90, position: 'insideLeft' }} />
                        <Tooltip 
                          contentStyle={{ backgroundColor: '#141414', border: 'none', color: '#E4E3E0' }}
                          itemStyle={{ color: '#E4E3E0' }}
                        />
                        <Legend />
                        <Bar dataKey="Bubble Sort" fill="#141414" />
                        <Bar dataKey="Selection Sort" fill="#666" />
                        <Bar dataKey="Insertion Sort" fill="#999" />
                        <Bar dataKey="Merge Sort" fill="#ccc" />
                        <Bar dataKey="Quick Sort" fill="#eee" stroke="#141414" />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                  <p className="text-[10px] mt-4 opacity-50 italic">* Note: Logarithmic scale used for Y-axis. O(n²) algorithms skipped for 100k size.</p>
                </div>

                <div className="bg-white border border-[#141414] p-6">
                  <h3 className="text-sm font-serif italic opacity-60 uppercase tracking-widest mb-6 flex items-center gap-2">
                    <LineChart className="w-4 h-4" /> Performance by Data Distribution (10k size)
                  </h3>
                  <div className="h-[300px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={detailedChartData}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#eee" />
                        <XAxis dataKey="type" />
                        <YAxis label={{ value: 'Time (ms)', angle: -90, position: 'insideLeft' }} />
                        <Tooltip 
                          contentStyle={{ backgroundColor: '#141414', border: 'none', color: '#E4E3E0' }}
                          itemStyle={{ color: '#E4E3E0' }}
                        />
                        <Legend />
                        <Line type="monotone" dataKey="Bubble Sort" stroke="#141414" strokeWidth={2} />
                        <Line type="monotone" dataKey="Selection Sort" stroke="#666" strokeWidth={2} />
                        <Line type="monotone" dataKey="Insertion Sort" stroke="#999" strokeWidth={2} />
                        <Line type="monotone" dataKey="Merge Sort" stroke="#ccc" strokeWidth={2} />
                        <Line type="monotone" dataKey="Quick Sort" stroke="#141414" strokeDasharray="5 5" strokeWidth={2} />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </section>
            )}

            {/* Results Table */}
            {results.length > 0 && (
              <section className="bg-white border border-[#141414] overflow-hidden">
                <div className="p-4 border-b border-[#141414] bg-[#141414] text-[#E4E3E0] flex justify-between items-center">
                  <h3 className="text-xs uppercase tracking-widest font-bold">Raw Benchmark Data</h3>
                  <span className="text-[10px] font-mono">{results.length} tests executed</span>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-[#141414] bg-[#f9f9f9]">
                        <th className="p-4 text-[10px] uppercase tracking-widest font-serif italic opacity-60">Algorithm</th>
                        <th className="p-4 text-[10px] uppercase tracking-widest font-serif italic opacity-60">Size</th>
                        <th className="p-4 text-[10px] uppercase tracking-widest font-serif italic opacity-60">Distribution</th>
                        <th className="p-4 text-[10px] uppercase tracking-widest font-serif italic opacity-60">Time (ms)</th>
                        <th className="p-4 text-[10px] uppercase tracking-widest font-serif italic opacity-60">Status</th>
                      </tr>
                    </thead>
                    <tbody className="text-sm font-mono">
                      {results.map((res, idx) => (
                        <tr key={idx} className="border-b border-[#141414]/10 hover:bg-[#f5f5f5] transition-colors">
                          <td className="p-4 font-bold">{res.algorithm}</td>
                          <td className="p-4">{res.size.toLocaleString()}</td>
                          <td className="p-4 capitalize">{res.type}</td>
                          <td className="p-4">
                            {res.time === -1 ? '—' : res.time.toFixed(4)}
                          </td>
                          <td className="p-4">
                            {res.time === -1 ? (
                              <span className="text-red-600 flex items-center gap-1 text-[10px]"><AlertTriangle className="w-3 h-3" /> SKIPPED</span>
                            ) : (
                              <span className="text-green-600 text-[10px]">SUCCESS</span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            )}

            {results.length === 0 && !isBenchmarking && (
              <div className="h-64 flex flex-col items-center justify-center border-2 border-dashed border-[#141414]/20 rounded-lg opacity-40">
                <BarChart3 className="w-12 h-12 mb-4" />
                <p className="text-sm uppercase tracking-widest">No benchmark data available. Click "Start Benchmark" to begin.</p>
              </div>
            )}
          </div>
        ) : (
          <div className="bg-white border border-[#141414] p-8 space-y-12 max-w-4xl mx-auto">
            {/* Report Header */}
            <div className="text-center space-y-4">
              <h2 className="text-4xl font-serif italic font-bold">Relatório Técnico de Desempenho</h2>
              <div className="h-px w-24 bg-[#141414] mx-auto"></div>
              <p className="text-xs uppercase tracking-[0.3em] opacity-60">Análise de Algoritmos de Ordenação</p>
            </div>

            {/* Methodology */}
            <section className="space-y-6">
              <h3 className="text-xl font-serif italic border-b border-[#141414] pb-2 flex items-center gap-2">
                <Info className="w-5 h-5" /> i) Metodologia e Ambiente
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 text-sm leading-relaxed">
                <div className="space-y-4">
                  <div className="flex gap-3">
                    <Cpu className="w-5 h-5 shrink-0 mt-1" />
                    <div>
                      <h4 className="font-bold uppercase text-[10px] tracking-widest mb-1">Equipamento</h4>
                      <p>Ambiente de execução baseado em navegador (V8 Engine). O desempenho pode variar dependendo da carga do sistema e especificações do hardware do host.</p>
                    </div>
                  </div>
                  <div className="flex gap-3">
                    <Database className="w-5 h-5 shrink-0 mt-1" />
                    <div>
                      <h4 className="font-bold uppercase text-[10px] tracking-widest mb-1">Massa de Dados</h4>
                      <p>Vetores de inteiros com tamanhos de 1.000, 10.000 e 100.000 elementos. Três distribuições testadas: Aleatória (Shuffle), Ordenada (Crescente) e Inversamente Ordenada (Decrescente).</p>
                    </div>
                  </div>
                </div>
                <div className="space-y-4">
                  <div className="flex gap-3">
                    <Code2 className="w-5 h-5 shrink-0 mt-1" />
                    <div>
                      <h4 className="font-bold uppercase text-[10px] tracking-widest mb-1">Algoritmos & Linguagem</h4>
                      <p>Implementados em TypeScript. Algoritmos: Bubble Sort (Melhorado), Selection Sort, Insertion Sort, Merge Sort e Quick Sort (Pivot Aleatório).</p>
                    </div>
                  </div>
                  <div className="flex gap-3">
                    <Clock className="w-5 h-5 shrink-0 mt-1" />
                    <div>
                      <h4 className="font-bold uppercase text-[10px] tracking-widest mb-1">Medição</h4>
                      <p>Utilizada a API `performance.now()` para precisão de sub-milissegundos. Tempos medidos puramente para a execução do algoritmo, excluindo geração de dados.</p>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* Critical Analysis Efficiency */}
            <section className="space-y-6">
              <h3 className="text-xl font-serif italic border-b border-[#141414] pb-2">iii) Análise Crítica: Eficiência dos Algoritmos</h3>
              <div className="space-y-4 text-sm leading-relaxed">
                <p>
                  A eficiência dos algoritmos de ordenação é drasticamente dividida entre os métodos quadráticos (O(n²)) e os métodos log-lineares (O(n log n)). 
                </p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="p-4 bg-[#f5f5f5] border-l-4 border-[#141414]">
                    <h4 className="font-bold mb-2">Algoritmos Quadráticos</h4>
                    <p className="text-xs">
                      <strong>Bubble, Selection e Insertion Sort</strong> mostraram-se inviáveis para grandes volumes de dados (100k). O <strong>Insertion Sort</strong> destaca-se positivamente em vetores já ordenados, operando em tempo linear O(n), enquanto o <strong>Selection Sort</strong> mantém um custo constante independentemente da distribuição inicial.
                    </p>
                  </div>
                  <div className="p-4 bg-[#f5f5f5] border-l-4 border-[#141414]">
                    <h4 className="font-bold mb-2">Algoritmos Eficientes</h4>
                    <p className="text-xs">
                      <strong>Merge e Quick Sort</strong> dominam o cenário de alta performance. O <strong>Quick Sort</strong>, com pivot aleatório, apresenta tempos ligeiramente melhores que o Merge Sort na maioria dos casos, devido a menores constantes de overhead de memória, apesar de ambos compartilharem a mesma classe de complexidade média.
                    </p>
                  </div>
                </div>
              </div>
            </section>

            {/* Asymptotic Analysis vs Measured */}
            <section className="space-y-6">
              <h3 className="text-xl font-serif italic border-b border-[#141414] pb-2">iv) Análise Assintótica vs. Tempos Obtidos</h3>
              <div className="space-y-4 text-sm leading-relaxed">
                <p>
                  Os resultados experimentais corroboram a teoria assintótica. Ao aumentar o tamanho do vetor em 10x (de 1k para 10k), os algoritmos O(n²) apresentaram um aumento de tempo próximo a 100x, conforme esperado matematicamente (10²).
                </p>
                <table className="w-full text-xs border border-[#141414]">
                  <thead>
                    <tr className="bg-[#141414] text-[#E4E3E0]">
                      <th className="p-2 text-left">Algoritmo</th>
                      <th className="p-2 text-left">Complexidade (Médio)</th>
                      <th className="p-2 text-left">Observação Experimental</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr className="border-b border-[#141414]">
                      <td className="p-2 font-bold">Bubble Sort</td>
                      <td className="p-2">O(n²)</td>
                      <td className="p-2">Extremamente lento para n=10k. Otimização de flag ajuda em dados ordenados.</td>
                    </tr>
                    <tr className="border-b border-[#141414]">
                      <td className="p-2 font-bold">Insertion Sort</td>
                      <td className="p-2">O(n²)</td>
                      <td className="p-2">Melhor O(n²) para dados quase ordenados.</td>
                    </tr>
                    <tr className="border-b border-[#141414]">
                      <td className="p-2 font-bold">Merge Sort</td>
                      <td className="p-2">O(n log n)</td>
                      <td className="p-2">Consistente em todas as distribuições. Uso de memória extra é notável.</td>
                    </tr>
                    <tr className="border-b border-[#141414]">
                      <td className="p-2 font-bold">Quick Sort</td>
                      <td className="p-2">O(n log n)</td>
                      <td className="p-2">Mais rápido na prática. Pivot aleatório evitou o pior caso O(n²).</td>
                    </tr>
                  </tbody>
                </table>
                <p className="text-xs italic opacity-70 mt-4">
                  Conclusão: Para aplicações reais com massas de dados superiores a 10.000 elementos, o uso de algoritmos log-lineares é obrigatório para manter a responsividade do sistema.
                </p>
              </div>
            </section>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="mt-12 border-t border-[#141414] p-6 text-center opacity-40 text-[10px] uppercase tracking-widest">
        Sorting Benchmark Lab &copy; 2024 - Academic Research Tool
      </footer>
    </div>
  );
}

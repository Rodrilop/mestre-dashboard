'use client'

import { useEffect, useState } from 'react'
import { supabase, type Lancamento, type ResumoObra, type GastoPorTipo, type GastoPorSemana } from '@/lib/supabase'
import Link from 'next/link'
import { ArrowLeft, CheckCircle, Clock, AlertTriangle, TrendingUp, HardHat } from 'lucide-react'
import { PieChart, Pie, Cell, AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts'

const TIPO_COLORS: Record<string, string> = {
  mao_de_obra: '#F97316',
  material: '#4ADE80',
  operacional: '#FBBF24',
  indefinido: '#9E9787',
}

const TIPO_LABELS: Record<string, string> = {
  mao_de_obra: 'Mão de Obra',
  material: 'Material',
  operacional: 'Operacional',
  indefinido: 'Indefinido',
}

export default function ObraPage({ params }: { params: { id: string } }) {
  const [resumo, setResumo] = useState<ResumoObra | null>(null)
  const [lancamentos, setLancamentos] = useState<Lancamento[]>([])
  const [porTipo, setPorTipo] = useState<GastoPorTipo[]>([])
  const [porSemana, setPorSemana] = useState<GastoPorSemana[]>([])
  const [loading, setLoading] = useState(true)
  const [tab, setTab] = useState<'visao' | 'lancamentos' | 'alertas'>('visao')

  useEffect(() => {
    async function load() {
      const [r1, r2, r3, r4] = await Promise.all([
        supabase.from('vw_resumo_obra').select('*').eq('obra_id', params.id).single(),
        supabase.from('lancamentos').select('*').eq('obra_id', params.id).order('criado_em', { ascending: false }),
        supabase.from('vw_gastos_por_tipo').select('*').eq('obra_id', params.id),
        supabase.from('vw_gastos_por_semana').select('*').eq('obra_id', params.id),
      ])
      setResumo(r1.data)
      setLancamentos(r2.data || [])
      setPorTipo(r3.data || [])
      setPorSemana(r4.data || [])
      setLoading(false)
    }
    load()
  }, [params.id])

  const pendentes = lancamentos.filter(l => !l.confirmado || l.flag)
  const pct = resumo?.pct_consumido || 0
  const isAlert = pct > 80

  const semanaData = porSemana.map(s => ({
    semana: new Date(s.semana).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' }),
    total: Number(s.total_semana),
  }))

  async function confirmarLancamento(id: string) {
    await supabase.from('lancamentos').update({ confirmado: true }).eq('id', id)
    setLancamentos(prev => prev.map(l => l.id === id ? { ...l, confirmado: true } : l))
  }

  return (
    <main className="min-h-screen" style={{ background: 'var(--bg)' }}>
      {/* Header */}
      <header style={{ borderBottom: '1px solid var(--border)', background: 'var(--bg-card)', position: 'sticky', top: 0, zIndex: 10 }}>
        <div className="max-w-2xl mx-auto px-4 py-3 flex items-center gap-3">
          <Link href="/" style={{ color: 'var(--text-secondary)', display: 'flex' }}>
            <ArrowLeft size={20} />
          </Link>
          <div style={{ flex: 1 }}>
            <div style={{ fontWeight: 700, fontSize: 15, color: 'var(--text-primary)', fontFamily: 'var(--font-display)' }}>
              {resumo?.obra_nome || '—'}
            </div>
            <div style={{ fontSize: 11, color: 'var(--text-secondary)', fontFamily: 'var(--font-mono)' }}>
              {resumo?.total_lancamentos || 0} lançamentos
            </div>
          </div>
          {isAlert && (
            <span className="badge" style={{ background: 'var(--red-dim)', color: 'var(--red)' }}>
              <AlertTriangle size={10} /> Alerta
            </span>
          )}
        </div>

        {/* Tabs */}
        <div className="max-w-2xl mx-auto px-4 flex gap-0" style={{ borderTop: '1px solid var(--border)' }}>
          {(['visao', 'lancamentos', 'alertas'] as const).map(t => (
            <button key={t} onClick={() => setTab(t)}
              style={{
                padding: '10px 16px', fontSize: 12, fontWeight: 500, cursor: 'pointer',
                background: 'none', border: 'none', fontFamily: 'var(--font-mono)',
                color: tab === t ? 'var(--orange)' : 'var(--text-muted)',
                borderBottom: tab === t ? '2px solid var(--orange)' : '2px solid transparent',
                letterSpacing: '0.04em',
              }}>
              {t === 'visao' ? 'VISÃO GERAL' : t === 'lancamentos' ? 'LANÇAMENTOS' : `ALERTAS ${pendentes.length > 0 ? `(${pendentes.length})` : ''}`}
            </button>
          ))}
        </div>
      </header>

      <div className="max-w-2xl mx-auto px-4 py-5 space-y-4">
        {loading && <div style={{ color: 'var(--text-muted)', textAlign: 'center', padding: 40 }}>carregando...</div>}

        {/* TAB: VISÃO GERAL */}
        {!loading && tab === 'visao' && (
          <>
            {/* Card principal */}
            <div className="stagger-1 card p-5">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 20 }}>
                <div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', fontFamily: 'var(--font-mono)', letterSpacing: '0.08em' }}>TOTAL GASTO</div>
                  <div className="font-display" style={{ fontSize: 32, fontWeight: 800, color: 'var(--text-primary)', lineHeight: 1.1 }}>
                    R$ {(resumo?.total_gasto || 0).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                  </div>
                </div>
                {resumo?.orcamento_total && (
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)', fontFamily: 'var(--font-mono)', letterSpacing: '0.08em' }}>ORÇADO</div>
                    <div style={{ fontSize: 20, fontWeight: 600, color: 'var(--text-secondary)', fontFamily: 'var(--font-mono)' }}>
                      R$ {resumo.orcamento_total.toLocaleString('pt-BR', { minimumFractionDigits: 0 })}
                    </div>
                  </div>
                )}
              </div>

              {resumo?.orcamento_total && (
                <>
                  <div className="progress-track" style={{ height: 10, marginBottom: 8 }}>
                    <div className="progress-fill" style={{
                      width: `${Math.min(pct, 100)}%`,
                      background: isAlert ? 'var(--red)' : pct > 60 ? 'var(--amber)' : 'var(--orange)'
                    }} />
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <div style={{ fontSize: 12, color: 'var(--text-secondary)', fontFamily: 'var(--font-mono)' }}>
                      {pct.toFixed(1)}% do orçamento
                    </div>
                    <div style={{ fontSize: 12, fontFamily: 'var(--font-mono)', color: (resumo.saldo || 0) >= 0 ? 'var(--green)' : 'var(--red)' }}>
                      Saldo: R$ {Math.abs(resumo.saldo || 0).toLocaleString('pt-BR', { minimumFractionDigits: 0 })}
                    </div>
                  </div>
                </>
              )}
            </div>

            {/* Gráfico de pizza */}
            {porTipo.length > 0 && (
              <div className="stagger-2 card p-5">
                <div style={{ fontSize: 11, color: 'var(--text-muted)', fontFamily: 'var(--font-mono)', letterSpacing: '0.08em', marginBottom: 16 }}>
                  GASTOS POR TIPO
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
                  <ResponsiveContainer width={140} height={140}>
                    <PieChart>
                      <Pie data={porTipo} dataKey="total" nameKey="tipo" cx="50%" cy="50%" innerRadius={40} outerRadius={65} strokeWidth={0}>
                        {porTipo.map((entry, i) => (
                          <Cell key={i} fill={TIPO_COLORS[entry.tipo] || '#9E9787'} />
                        ))}
                      </Pie>
                    </PieChart>
                  </ResponsiveContainer>
                  <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 10 }}>
                    {porTipo.map((t, i) => (
                      <div key={i} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          <div style={{ width: 8, height: 8, borderRadius: 2, background: TIPO_COLORS[t.tipo] || '#9E9787' }} />
                          <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{TIPO_LABELS[t.tipo] || t.tipo}</div>
                        </div>
                        <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-primary)', fontFamily: 'var(--font-mono)' }}>
                          R$ {Number(t.total).toLocaleString('pt-BR', { minimumFractionDigits: 0 })}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Gráfico de linha semanal */}
            {semanaData.length > 1 && (
              <div className="stagger-3 card p-5">
                <div style={{ fontSize: 11, color: 'var(--text-muted)', fontFamily: 'var(--font-mono)', letterSpacing: '0.08em', marginBottom: 16 }}>
                  GASTOS POR SEMANA
                </div>
                <ResponsiveContainer width="100%" height={140}>
                  <AreaChart data={semanaData}>
                    <defs>
                      <linearGradient id="grad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#F97316" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="#F97316" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <XAxis dataKey="semana" tick={{ fill: '#625E53', fontSize: 10, fontFamily: 'var(--font-mono)' }} axisLine={false} tickLine={false} />
                    <YAxis hide />
                    <Tooltip
                      contentStyle={{ background: 'var(--bg-elevated)', border: '1px solid var(--border)', borderRadius: 8, fontSize: 12 }}
                      labelStyle={{ color: 'var(--text-secondary)' }}
                      itemStyle={{ color: 'var(--orange)' }}
                      formatter={(v: number) => [`R$ ${v.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`, 'Gasto']}
                    />
                    <Area type="monotone" dataKey="total" stroke="#F97316" strokeWidth={2} fill="url(#grad)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            )}
          </>
        )}

        {/* TAB: LANÇAMENTOS */}
        {!loading && tab === 'lancamentos' && (
          <div className="stagger-1 space-y-2">
            {lancamentos.length === 0 && (
              <div className="card p-8 text-center" style={{ color: 'var(--text-muted)' }}>Nenhum lançamento ainda.</div>
            )}
            {lancamentos.map((l, i) => (
              <LancamentoCard key={l.id} lancamento={l} onConfirmar={() => confirmarLancamento(l.id)} />
            ))}
          </div>
        )}

        {/* TAB: ALERTAS */}
        {!loading && tab === 'alertas' && (
          <div className="stagger-1 space-y-3">
            {/* Alerta orçamento */}
            {isAlert && (
              <div className="card p-4" style={{ borderColor: 'var(--red)', borderWidth: 1 }}>
                <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
                  <AlertTriangle size={18} style={{ color: 'var(--red)', flexShrink: 0, marginTop: 1 }} />
                  <div>
                    <div style={{ fontWeight: 600, fontSize: 14, color: 'var(--text-primary)' }}>Orçamento crítico</div>
                    <div style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 2 }}>
                      {pct.toFixed(0)}% do orçamento já foi consumido. Revise os próximos gastos.
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Lançamentos pendentes */}
            {pendentes.length === 0 && !isAlert && (
              <div className="card p-8 text-center" style={{ color: 'var(--text-secondary)' }}>
                <CheckCircle size={28} style={{ margin: '0 auto 8px', color: 'var(--green)' }} />
                Tudo em dia. Nenhum alerta no momento.
              </div>
            )}
            {pendentes.map(l => (
              <div key={l.id} className="card p-4" style={{ borderColor: 'var(--amber)', borderWidth: 1 }}>
                <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
                  <Clock size={16} style={{ color: 'var(--amber)', flexShrink: 0, marginTop: 2 }} />
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 13, color: 'var(--text-primary)', marginBottom: 4 }}>{l.descricao_original}</div>
                    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                      {l.flag === 'valor_ausente' && (
                        <span className="badge" style={{ background: 'var(--amber-dim)', color: 'var(--amber)' }}>sem valor</span>
                      )}
                      {!l.confirmado && (
                        <span className="badge" style={{ background: 'var(--orange-dim)', color: 'var(--orange)' }}>não confirmado</span>
                      )}
                      <span className="badge" style={{ background: 'var(--bg-elevated)', color: 'var(--text-muted)' }}>
                        {TIPO_LABELS[l.tipo] || l.tipo}
                      </span>
                    </div>
                  </div>
                  {!l.confirmado && (
                    <button onClick={() => confirmarLancamento(l.id)}
                      style={{ fontSize: 11, padding: '4px 10px', borderRadius: 99, background: 'var(--green-dim)', color: 'var(--green)', border: 'none', cursor: 'pointer', fontFamily: 'var(--font-mono)', whiteSpace: 'nowrap' }}>
                      Confirmar
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  )
}

function LancamentoCard({ lancamento: l, onConfirmar }: { lancamento: Lancamento; onConfirmar: () => void }) {
  const cor = TIPO_COLORS[l.tipo] || '#9E9787'

  return (
    <div className="card p-4" style={{ borderLeft: `3px solid ${cor}` }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
        <div style={{ flex: 1 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 4 }}>
            <span style={{ fontSize: 11, color: cor, fontFamily: 'var(--font-mono)', fontWeight: 500 }}>
              {TIPO_LABELS[l.tipo] || l.tipo}
            </span>
            <span style={{ fontSize: 11, color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
              · {l.subcategoria}
            </span>
          </div>
          <div style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 6 }}>{l.descricao_original}</div>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {l.destinatario && (
              <span className="badge" style={{ background: 'var(--bg-elevated)', color: 'var(--text-muted)' }}>
                {l.destinatario}
              </span>
            )}
            {l.flag && (
              <span className="badge" style={{ background: 'var(--amber-dim)', color: 'var(--amber)' }}>
                {l.flag}
              </span>
            )}
            <span className="badge" style={{ background: 'var(--bg-elevated)', color: 'var(--text-muted)' }}>
              conf. {l.confianca}
            </span>
          </div>
        </div>
        <div style={{ textAlign: 'right', flexShrink: 0 }}>
          {l.valor_bruto != null ? (
            <div style={{ fontSize: 16, fontWeight: 600, color: 'var(--text-primary)', fontFamily: 'var(--font-mono)' }}>
              R$ {l.valor_bruto.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
            </div>
          ) : (
            <div style={{ fontSize: 13, color: 'var(--amber)' }}>sem valor</div>
          )}
          <div style={{ fontSize: 11, color: 'var(--text-muted)', fontFamily: 'var(--font-mono)', marginTop: 2 }}>
            {new Date(l.data_referencia).toLocaleDateString('pt-BR')}
          </div>
          {!l.confirmado && (
            <button onClick={onConfirmar}
              style={{ marginTop: 6, fontSize: 11, padding: '3px 8px', borderRadius: 99, background: 'var(--green-dim)', color: 'var(--green)', border: 'none', cursor: 'pointer', fontFamily: 'var(--font-mono)' }}>
              ✓ confirmar
            </button>
          )}
        </div>
      </div>
    </div>
  )
}

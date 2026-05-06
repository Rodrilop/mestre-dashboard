'use client'

import { useEffect, useState, useRef } from 'react'
import { supabase, type Lancamento, type ResumoObra, type GastoPorTipo, type GastoPorSemana } from '@/lib/supabase'
import Link from 'next/link'
import { ArrowLeft, CheckCircle, Clock, AlertTriangle, TrendingUp, TrendingDown, Minus, Check } from 'lucide-react'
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
        supabase.from('lancamentos').select('*').eq('obra_id', params.id).order('data_referencia', { ascending: false }),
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
  const isWarning = pct > 60 && pct <= 80
  const progressColor = isAlert ? 'var(--red)' : isWarning ? 'var(--amber)' : 'var(--orange)'

  const semanaData = porSemana.map(s => ({
    semana: new Date(s.semana).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' }),
    total: Number(s.total_semana),
  }))

  const tendencia = (() => {
    if (semanaData.length < 2) return null
    const ultima = semanaData[semanaData.length - 1].total
    const penultima = semanaData[semanaData.length - 2].total
    if (penultima === 0) return null
    const diff = ((ultima - penultima) / penultima) * 100
    return { pct: Math.abs(diff).toFixed(0), subindo: diff > 0, igual: Math.abs(diff) < 5 }
  })()

  async function confirmarLancamento(id: string) {
    await supabase.from('lancamentos').update({ confirmado: true }).eq('id', id)
    setLancamentos(prev => prev.map(l => l.id === id ? { ...l, confirmado: true } : l))
  }

  return (
    <main className="min-h-screen" style={{ background: 'var(--bg)' }}>
      <header style={{ borderBottom: '1px solid var(--border)', background: 'var(--bg-card)', position: 'sticky', top: 0, zIndex: 10 }}>
        <div className="max-w-2xl mx-auto px-4 py-3 flex items-center gap-3">
          <Link href="/" style={{ color: 'var(--text-secondary)', display: 'flex', padding: 4, margin: -4 }}>
            <ArrowLeft size={20} />
          </Link>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontWeight: 700, fontSize: 15, color: 'var(--text-primary)', fontFamily: 'var(--font-display)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {resumo?.obra_nome || '—'}
            </div>
            <div style={{ fontSize: 11, color: 'var(--text-secondary)', fontFamily: 'var(--font-mono)' }}>
              {resumo?.total_lancamentos || 0} lançamentos
            </div>
          </div>
          {isAlert && (
            <span className="badge" style={{ background: 'rgba(242,113,113,0.1)', color: 'var(--red)', gap: 4, flexShrink: 0 }}>
              <AlertTriangle size={10} /> Crítico
            </span>
          )}
        </div>
        <div className="max-w-2xl mx-auto px-4 flex" style={{ borderTop: '1px solid var(--border)' }}>
          {(['visao', 'lancamentos', 'alertas'] as const).map(t => (
            <button key={t} onClick={() => setTab(t)} style={{
              flex: 1, padding: '10px 4px', fontSize: 11, fontWeight: 600, cursor: 'pointer',
              background: 'none', border: 'none', fontFamily: 'var(--font-mono)',
              color: tab === t ? 'var(--orange)' : 'var(--text-muted)',
              borderBottom: tab === t ? '2px solid var(--orange)' : '2px solid transparent',
              letterSpacing: '0.04em', transition: 'color 0.15s ease',
            }}>
              {t === 'visao' ? 'VISÃO' : t === 'lancamentos' ? 'GASTOS' : `ALERTAS${pendentes.length > 0 ? ` (${pendentes.length})` : ''}`}
            </button>
          ))}
        </div>
      </header>

      <div className="max-w-2xl mx-auto px-4 py-4 space-y-4">
        {loading && [1,2,3].map(i => (
          <div key={i} className="card p-4" style={{ opacity: 0.4 }}>
            <div style={{ height: 12, width: '50%', background: 'var(--border-light)', borderRadius: 6, marginBottom: 10 }} />
            <div style={{ height: 32, width: '70%', background: 'var(--border-light)', borderRadius: 6 }} />
          </div>
        ))}

        {/* VISÃO GERAL */}
        {!loading && tab === 'visao' && (
          <>
            <div className="stagger-1 card p-5">
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 20 }}>
                <div>
                  <div style={{ fontSize: 10, color: 'var(--text-muted)', fontFamily: 'var(--font-mono)', letterSpacing: '0.08em', marginBottom: 4 }}>TOTAL GASTO</div>
                  <div className="font-display" style={{ fontSize: 30, fontWeight: 800, color: 'var(--text-primary)', lineHeight: 1 }}>
                    R$ {(resumo?.total_gasto || 0).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                  </div>
                </div>
                {resumo?.orcamento_total && (
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontSize: 10, color: 'var(--text-muted)', fontFamily: 'var(--font-mono)', letterSpacing: '0.08em', marginBottom: 4 }}>SALDO</div>
                    <div className="font-display" style={{ fontSize: 30, fontWeight: 800, lineHeight: 1, color: (resumo.saldo || 0) >= 0 ? 'var(--green)' : 'var(--red)' }}>
                      R$ {Math.abs(resumo.saldo || 0).toLocaleString('pt-BR', { minimumFractionDigits: 0 })}
                    </div>
                  </div>
                )}
              </div>
              {resumo?.orcamento_total && (
                <>
                  <div className="progress-track" style={{ height: 10, marginBottom: 8 }}>
                    <div className="progress-fill" style={{ width: `${Math.min(pct, 100)}%`, background: progressColor }} />
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div style={{ fontSize: 12, color: 'var(--text-secondary)', fontFamily: 'var(--font-mono)' }}>
                      {pct.toFixed(1)}% de R$ {resumo.orcamento_total.toLocaleString('pt-BR', { minimumFractionDigits: 0 })}
                    </div>
                    {isAlert && <div style={{ fontSize: 11, color: 'var(--red)', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 4 }}><AlertTriangle size={11} /> Orçamento crítico</div>}
                    {isWarning && !isAlert && <div style={{ fontSize: 11, color: 'var(--amber)', fontWeight: 500 }}>Mais da metade gasta</div>}
                  </div>
                </>
              )}
            </div>

            {porTipo.length > 0 && (
              <div className="stagger-2 card p-5">
                <div style={{ fontSize: 10, color: 'var(--text-muted)', fontFamily: 'var(--font-mono)', letterSpacing: '0.08em', marginBottom: 16 }}>COMPOSIÇÃO DOS GASTOS</div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                  <div style={{ flexShrink: 0 }}>
                    <ResponsiveContainer width={120} height={120}>
                      <PieChart>
                        <Pie data={porTipo} dataKey="total" nameKey="tipo" cx="50%" cy="50%" innerRadius={35} outerRadius={57} strokeWidth={0} paddingAngle={2}>
                          {porTipo.map((entry, i) => <Cell key={i} fill={TIPO_COLORS[entry.tipo] || '#9E9787'} />)}
                        </Pie>
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                  <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 10 }}>
                    {porTipo.map((t, i) => {
                      const totalGeral = porTipo.reduce((a, x) => a + Number(x.total), 0)
                      const pctTipo = totalGeral > 0 ? ((Number(t.total) / totalGeral) * 100).toFixed(0) : '0'
                      return (
                        <div key={i}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 3 }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                              <div style={{ width: 8, height: 8, borderRadius: 2, background: TIPO_COLORS[t.tipo] || '#9E9787' }} />
                              <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{TIPO_LABELS[t.tipo]}</span>
                            </div>
                            <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-primary)', fontFamily: 'var(--font-mono)' }}>{pctTipo}%</span>
                          </div>
                          <div style={{ height: 3, background: 'var(--border)', borderRadius: 99, overflow: 'hidden' }}>
                            <div style={{ height: '100%', width: `${pctTipo}%`, background: TIPO_COLORS[t.tipo], borderRadius: 99 }} />
                          </div>
                        </div>
                      )
                    })}
                  </div>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: `repeat(${Math.min(porTipo.length, 3)}, 1fr)`, gap: 8, marginTop: 16, paddingTop: 16, borderTop: '1px solid var(--border)' }}>
                  {porTipo.map((t, i) => (
                    <div key={i} style={{ textAlign: 'center' }}>
                      <div style={{ fontSize: 10, color: 'var(--text-muted)', fontFamily: 'var(--font-mono)', marginBottom: 2 }}>{TIPO_LABELS[t.tipo]?.split(' ')[0].toUpperCase()}</div>
                      <div style={{ fontSize: 13, fontWeight: 600, color: TIPO_COLORS[t.tipo], fontFamily: 'var(--font-mono)' }}>R$ {Number(t.total).toLocaleString('pt-BR', { minimumFractionDigits: 0 })}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {semanaData.length > 0 && (
              <div className="stagger-3 card p-5">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                  <div style={{ fontSize: 10, color: 'var(--text-muted)', fontFamily: 'var(--font-mono)', letterSpacing: '0.08em' }}>GASTOS POR SEMANA</div>
                  {tendencia && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 11, fontWeight: 600, fontFamily: 'var(--font-mono)', color: tendencia.igual ? 'var(--text-muted)' : tendencia.subindo ? 'var(--red)' : 'var(--green)' }}>
                      {tendencia.igual ? <Minus size={12} /> : tendencia.subindo ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
                      {tendencia.igual ? 'Estável' : `${tendencia.pct}% ${tendencia.subindo ? 'a mais' : 'a menos'}`}
                    </div>
                  )}
                </div>
                <ResponsiveContainer width="100%" height={130}>
                  <AreaChart data={semanaData} margin={{ top: 4, right: 0, left: 0, bottom: 0 }}>
                    <defs>
                      <linearGradient id="gradSemana" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#F97316" stopOpacity={0.25} />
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
                    <Area type="monotone" dataKey="total" stroke="#F97316" strokeWidth={2} fill="url(#gradSemana)" dot={{ fill: '#F97316', r: 3, strokeWidth: 0 }} activeDot={{ r: 5, fill: '#F97316' }} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            )}
          </>
        )}

        {/* GASTOS */}
        {!loading && tab === 'lancamentos' && (
          <div className="stagger-1" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {lancamentos.length === 0 && (
              <div className="card p-10 text-center" style={{ color: 'var(--text-muted)' }}>
                Nenhum lançamento ainda.
              </div>
            )}
            {(() => {
              const grupos: Record<string, Lancamento[]> = {}
              lancamentos.forEach(l => {
                const data = new Date(l.data_referencia).toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' })
                if (!grupos[data]) grupos[data] = []
                grupos[data].push(l)
              })
              return Object.entries(grupos).map(([data, items]) => (
                <div key={data}>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', fontFamily: 'var(--font-mono)', letterSpacing: '0.04em', marginBottom: 6, marginTop: 4, textTransform: 'capitalize' }}>
                    {data}
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                    {items.map(l => <SwipeLancamentoCard key={l.id} lancamento={l} onConfirmar={() => confirmarLancamento(l.id)} />)}
                  </div>
                </div>
              ))
            })()}
          </div>
        )}

        {/* ALERTAS */}
        {!loading && tab === 'alertas' && (
          <div className="stagger-1" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {isAlert && (
              <div className="card p-4" style={{ borderColor: 'var(--red)', borderWidth: 1 }}>
                <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
                  <AlertTriangle size={18} style={{ color: 'var(--red)', flexShrink: 0, marginTop: 1 }} />
                  <div>
                    <div style={{ fontWeight: 600, fontSize: 14, color: 'var(--text-primary)' }}>Orçamento em estado crítico</div>
                    <div style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 2, lineHeight: 1.5 }}>
                      {pct.toFixed(0)}% do orçamento já foi consumido. Revise os próximos gastos com cuidado.
                    </div>
                  </div>
                </div>
              </div>
            )}
            {pendentes.length === 0 && !isAlert && (
              <div className="card p-10 text-center" style={{ color: 'var(--text-secondary)' }}>
                <CheckCircle size={28} style={{ margin: '0 auto 10px', color: 'var(--green)' }} />
                <div style={{ fontWeight: 500 }}>Tudo em dia</div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4 }}>Nenhum alerta no momento</div>
              </div>
            )}
            {pendentes.map(l => (
              <div key={l.id} className="card p-4" style={{ borderColor: 'var(--amber)', borderWidth: 1 }}>
                <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
                  <Clock size={16} style={{ color: 'var(--amber)', flexShrink: 0, marginTop: 2 }} />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 13, color: 'var(--text-primary)', marginBottom: 6, lineHeight: 1.4 }}>{l.descricao_original}</div>
                    <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap' }}>
                      {l.flag === 'valor_ausente' && <span className="badge" style={{ background: 'var(--amber-dim)', color: 'var(--amber)' }}>sem valor</span>}
                      {!l.confirmado && <span className="badge" style={{ background: 'var(--orange-dim)', color: 'var(--orange)' }}>não confirmado</span>}
                      <span className="badge" style={{ background: 'var(--bg-elevated)', color: 'var(--text-muted)' }}>{TIPO_LABELS[l.tipo] || l.tipo}</span>
                    </div>
                  </div>
                  {!l.confirmado && (
                    <button onClick={() => confirmarLancamento(l.id)} style={{ padding: '6px 12px', borderRadius: 99, background: 'var(--green-dim)', color: 'var(--green)', border: '1px solid rgba(74,222,128,0.2)', cursor: 'pointer', fontSize: 12, fontFamily: 'var(--font-mono)', fontWeight: 600, whiteSpace: 'nowrap', flexShrink: 0 }}>
                      ✓ OK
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

function SwipeLancamentoCard({ lancamento: l, onConfirmar }: { lancamento: Lancamento; onConfirmar: () => void }) {
  const cor = TIPO_COLORS[l.tipo] || '#9E9787'
  const [offset, setOffset] = useState(0)
  const [confirmed, setConfirmed] = useState(l.confirmado)
  const [swiping, setSwiping] = useState(false)
  const startX = useRef<number | null>(null)
  const THRESHOLD = 80

  function onTouchStart(e: React.TouchEvent) {
    if (confirmed) return
    startX.current = e.touches[0].clientX
    setSwiping(true)
  }

  function onTouchMove(e: React.TouchEvent) {
    if (startX.current === null || confirmed) return
    const dx = e.touches[0].clientX - startX.current
    if (dx > 0) setOffset(Math.min(dx, THRESHOLD + 20))
  }

  async function onTouchEnd() {
    if (offset >= THRESHOLD && !confirmed) {
      setConfirmed(true)
      setOffset(0)
      await onConfirmar()
    } else {
      setOffset(0)
    }
    setSwiping(false)
    startX.current = null
  }

  const swipePct = Math.min(offset / THRESHOLD, 1)

  return (
    <div style={{ position: 'relative', overflow: 'hidden', borderRadius: 10 }}>
      <div style={{ position: 'absolute', inset: 0, borderRadius: 10, background: 'var(--green-dim)', display: 'flex', alignItems: 'center', paddingLeft: 20, opacity: swipePct, transition: swiping ? 'none' : 'opacity 0.2s ease' }}>
        <Check size={20} style={{ color: 'var(--green)' }} />
        <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--green)', marginLeft: 6, fontFamily: 'var(--font-mono)' }}>
          {swipePct >= 1 ? 'Confirmado!' : 'Confirmar →'}
        </span>
      </div>
      <div
        className="card p-4"
        onTouchStart={onTouchStart}
        onTouchMove={onTouchMove}
        onTouchEnd={onTouchEnd}
        style={{ transform: `translateX(${offset}px)`, transition: swiping ? 'none' : 'transform 0.3s cubic-bezier(0.16,1,0.3,1)', borderLeft: `3px solid ${confirmed ? 'var(--green)' : cor}`, opacity: confirmed ? 0.65 : 1, userSelect: 'none', touchAction: 'pan-y' }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 4 }}>
              <div style={{ width: 6, height: 6, borderRadius: 2, background: confirmed ? 'var(--green)' : cor, flexShrink: 0 }} />
              <span style={{ fontSize: 11, color: confirmed ? 'var(--green)' : cor, fontFamily: 'var(--font-mono)', fontWeight: 600 }}>{TIPO_LABELS[l.tipo] || l.tipo}</span>
              <span style={{ fontSize: 11, color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>· {l.subcategoria}</span>
            </div>
            <div style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 6, lineHeight: 1.4, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {l.descricao_original}
            </div>
            <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap' }}>
              {l.destinatario && <span className="badge" style={{ background: 'var(--bg-elevated)', color: 'var(--text-muted)' }}>{l.destinatario}</span>}
              {l.flag && <span className="badge" style={{ background: 'var(--amber-dim)', color: 'var(--amber)' }}>{l.flag}</span>}
              {!l.confirmado && !confirmed && <span className="badge" style={{ background: 'var(--orange-dim)', color: 'var(--orange)', fontSize: 10 }}>← deslize p/ confirmar</span>}
              {confirmed && <span className="badge" style={{ background: 'var(--green-dim)', color: 'var(--green)' }}><Check size={9} /> confirmado</span>}
            </div>
          </div>
          <div style={{ textAlign: 'right', flexShrink: 0 }}>
            {l.valor_bruto != null
              ? <div style={{ fontSize: 16, fontWeight: 700, color: 'var(--text-primary)', fontFamily: 'var(--font-mono)' }}>R$ {l.valor_bruto.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</div>
              : <div style={{ fontSize: 12, color: 'var(--amber)', fontWeight: 500 }}>sem valor</div>
            }
            <div style={{ fontSize: 10, color: 'var(--text-muted)', fontFamily: 'var(--font-mono)', marginTop: 2 }}>
              {new Date(l.data_referencia).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' })}
            </div>
            {!confirmed && !l.confirmado && (
              <button onClick={onConfirmar} style={{ marginTop: 6, fontSize: 11, padding: '3px 8px', borderRadius: 99, background: 'var(--green-dim)', color: 'var(--green)', border: 'none', cursor: 'pointer', fontFamily: 'var(--font-mono)' }}>✓</button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

'use client'

import { useEffect, useState } from 'react'
import { supabase, type ResumoObra } from '@/lib/supabase'
import Link from 'next/link'
import { HardHat, AlertTriangle, ChevronRight, Activity, MessageCircle } from 'lucide-react'


export default function Home() {
  const [obras, setObras] = useState<ResumoObra[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function load() {
      const { data } = await supabase.from('vw_resumo_obra').select('*')
      setObras(data || [])
      setLoading(false)
    }
    load()
  }, [])

  const totalGasto = obras.reduce((a, o) => a + (o.total_gasto || 0), 0)
  const totalOrcado = obras.reduce((a, o) => a + (o.orcamento_total || 0), 0)
  const totalPendentes = obras.reduce((a, o) => a + (o.pendentes_confirmacao || 0), 0)
  const obrasEmAlerta = obras.filter(o => (o.pct_consumido || 0) > 80)

  return (
    <main className="min-h-screen" style={{ background: 'var(--bg)' }}>
      <header style={{ borderBottom: '1px solid var(--border)', background: 'var(--bg-card)' }}>
        <div className="max-w-2xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div style={{ background: 'var(--orange)', borderRadius: 8, padding: '6px 8px' }}>
              <HardHat size={18} color="#fff" />
            </div>
            <span className="font-display text-xl" style={{ color: 'var(--text-primary)', fontWeight: 800 }}>MESTRE</span>
          </div>
          <div className="flex items-center gap-2">
            {totalPendentes > 0 && (
              <span className="badge" style={{ background: 'var(--amber-dim)', color: 'var(--amber)', gap: 4 }}>
                <AlertTriangle size={10} />{totalPendentes} pendentes
              </span>
            )}
            <span className="badge" style={{ background: 'var(--green-dim)', color: 'var(--green)', gap: 4 }}>
              <Activity size={10} />online
            </span>
          </div>
        </div>
      </header>

      <div className="max-w-2xl mx-auto px-4 py-5 space-y-4">
        {!loading && obrasEmAlerta.length > 0 && (
          <div className="stagger-1" style={{ background: 'rgba(242,113,113,0.08)', border: '1px solid var(--red)', borderRadius: 12, padding: '12px 16px', display: 'flex', alignItems: 'center', gap: 12 }}>
            <AlertTriangle size={20} style={{ color: 'var(--red)', flexShrink: 0 }} />
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--red)' }}>
                {obrasEmAlerta.length === 1
                  ? `${obrasEmAlerta[0].obra_nome} atingiu ${obrasEmAlerta[0].pct_consumido?.toFixed(0)}% do orçamento`
                  : `${obrasEmAlerta.length} obras com orçamento crítico`}
              </div>
              <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 2 }}>Revise os próximos gastos antes de continuar</div>
            </div>
            <ChevronRight size={16} style={{ color: 'var(--red)', flexShrink: 0 }} />
          </div>
        )}

        <div className="stagger-1 card p-5">
          <div style={{ display: 'grid', gridTemplateColumns: totalOrcado > 0 ? '1fr 1fr' : '1fr', gap: 16 }}>
            <div>
              <div style={{ color: 'var(--text-muted)', fontSize: 10, fontFamily: 'var(--font-mono)', letterSpacing: '0.08em', marginBottom: 6 }}>TOTAL GASTO</div>
              <div className="font-display" style={{ fontSize: 28, fontWeight: 800, color: 'var(--text-primary)', lineHeight: 1 }}>
                {loading ? '—' : `R$ ${totalGasto.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`}
              </div>
            </div>
            {totalOrcado > 0 && (
              <div style={{ textAlign: 'right' }}>
                <div style={{ color: 'var(--text-muted)', fontSize: 10, fontFamily: 'var(--font-mono)', letterSpacing: '0.08em', marginBottom: 6 }}>SALDO TOTAL</div>
                <div className="font-display" style={{ fontSize: 28, fontWeight: 800, lineHeight: 1, color: (totalOrcado - totalGasto) >= 0 ? 'var(--green)' : 'var(--red)' }}>
                  {loading ? '—' : `R$ ${Math.abs(totalOrcado - totalGasto).toLocaleString('pt-BR', { minimumFractionDigits: 0 })}`}
                </div>
              </div>
            )}
          </div>
          {totalOrcado > 0 && !loading && (
            <div style={{ marginTop: 16 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                <span style={{ fontSize: 11, color: 'var(--text-secondary)', fontFamily: 'var(--font-mono)' }}>{((totalGasto / totalOrcado) * 100).toFixed(0)}% do orçamento total</span>
                <span style={{ fontSize: 11, color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>de R$ {totalOrcado.toLocaleString('pt-BR', { minimumFractionDigits: 0 })}</span>
              </div>
              <div className="progress-track" style={{ height: 6 }}>
                <div className="progress-fill" style={{ width: `${Math.min((totalGasto / totalOrcado) * 100, 100)}%`, background: (totalGasto / totalOrcado) > 0.8 ? 'var(--red)' : (totalGasto / totalOrcado) > 0.6 ? 'var(--amber)' : 'var(--orange)' }} />
              </div>
            </div>
          )}
          <div style={{ marginTop: 12, fontSize: 12, color: 'var(--text-muted)' }}>
            {obras.length} obra{obras.length !== 1 ? 's' : ''} ativa{obras.length !== 1 ? 's' : ''}
            {totalPendentes > 0 && <span style={{ color: 'var(--amber)', marginLeft: 8 }}>· {totalPendentes} lançamentos pendentes</span>}
          </div>
        </div>

        <div className="stagger-2">
          <div style={{ color: 'var(--text-muted)', fontSize: 10, fontFamily: 'var(--font-mono)', letterSpacing: '0.08em', marginBottom: 10 }}>SUAS OBRAS</div>
          <div className="space-y-3">
            {loading && <><SkeletonCard /><SkeletonCard /></>}
            {!loading && obras.length === 0 && (
              <div className="card p-8 text-center" style={{ color: 'var(--text-secondary)' }}>
                <HardHat size={32} style={{ margin: '0 auto 12px', opacity: 0.3 }} />
                <div style={{ fontWeight: 500 }}>Nenhuma obra cadastrada ainda</div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4 }}>Mande um gasto no WhatsApp para começar</div>
              </div>
            )}
            {obras.map(obra => <ObraCard key={obra.obra_id} obra={obra} />)}
          </div>
        </div>

        <div className="stagger-3">
          <a href="https://wa.me/15556334877" target="_blank" rel="noopener noreferrer" style={{ textDecoration: 'none', display: 'block' }}>
            <div style={{ background: 'linear-gradient(135deg, #1DA851 0%, #128C7E 100%)', borderRadius: 12, padding: '14px 18px', display: 'flex', alignItems: 'center', gap: 12, cursor: 'pointer' }}>
              <MessageCircle size={22} color="#fff" />
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 14, fontWeight: 600, color: '#fff' }}>Registrar gasto agora</div>
                <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.75)', marginTop: 1 }}>Mande uma mensagem no WhatsApp</div>
              </div>
              <ChevronRight size={18} color="rgba(255,255,255,0.75)" />
            </div>
          </a>
        </div>
      </div>
    </main>
  )
}

function SkeletonCard() {
  return (
    <div className="card p-4" style={{ opacity: 0.4 }}>
      <div style={{ height: 14, width: '40%', background: 'var(--border-light)', borderRadius: 6, marginBottom: 8 }} />
      <div style={{ height: 24, width: '60%', background: 'var(--border-light)', borderRadius: 6, marginBottom: 12 }} />
      <div style={{ height: 6, background: 'var(--border-light)', borderRadius: 99 }} />
    </div>
  )
}

function ObraCard({ obra }: { obra: ResumoObra }) {
  const pct = obra.pct_consumido || 0
  const isAlert = pct > 80
  const isWarning = pct > 60 && pct <= 80
  const progressColor = isAlert ? 'var(--red)' : isWarning ? 'var(--amber)' : 'var(--orange)'

  return (
    <Link href={`/obra/${obra.obra_id}`} style={{ display: 'block', textDecoration: 'none' }}>
      <div className="card p-4" style={{ cursor: 'pointer', borderColor: isAlert ? 'rgba(242,113,113,0.3)' : 'var(--border)', transition: 'border-color 0.15s ease' }}
        onMouseEnter={e => (e.currentTarget.style.borderColor = isAlert ? 'var(--red)' : 'var(--border-light)')}
        onMouseLeave={e => (e.currentTarget.style.borderColor = isAlert ? 'rgba(242,113,113,0.3)' : 'var(--border)')}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 14 }}>
          <div>
            <div style={{ fontWeight: 600, fontSize: 15, color: 'var(--text-primary)' }}>{obra.obra_nome}</div>
            <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 2 }}>
              {obra.total_lancamentos} lançamento{obra.total_lancamentos !== 1 ? 's' : ''}
              {obra.pendentes_confirmacao > 0 && <span style={{ color: 'var(--amber)', marginLeft: 6 }}>· {obra.pendentes_confirmacao} pendente{obra.pendentes_confirmacao !== 1 ? 's' : ''}</span>}
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            {isAlert && <span style={{ fontSize: 10, fontWeight: 600, color: 'var(--red)', background: 'rgba(242,113,113,0.1)', padding: '2px 8px', borderRadius: 99, fontFamily: 'var(--font-mono)' }}>CRÍTICO</span>}
            <ChevronRight size={16} style={{ color: 'var(--text-muted)' }} />
          </div>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: obra.orcamento_total ? '1fr 1fr 1fr' : '1fr', gap: 12, marginBottom: obra.orcamento_total ? 14 : 0 }}>
          <div>
            <div style={{ fontSize: 10, color: 'var(--text-muted)', fontFamily: 'var(--font-mono)', letterSpacing: '0.06em', marginBottom: 3 }}>GASTO</div>
            <div style={{ fontSize: 17, fontWeight: 700, color: 'var(--text-primary)', fontFamily: 'var(--font-mono)' }}>R$ {(obra.total_gasto || 0).toLocaleString('pt-BR', { minimumFractionDigits: 0 })}</div>
          </div>
          {obra.orcamento_total && (
            <>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: 10, color: 'var(--text-muted)', fontFamily: 'var(--font-mono)', letterSpacing: '0.06em', marginBottom: 3 }}>ORÇADO</div>
                <div style={{ fontSize: 17, fontWeight: 700, color: 'var(--text-secondary)', fontFamily: 'var(--font-mono)' }}>R$ {obra.orcamento_total.toLocaleString('pt-BR', { minimumFractionDigits: 0 })}</div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontSize: 10, color: 'var(--text-muted)', fontFamily: 'var(--font-mono)', letterSpacing: '0.06em', marginBottom: 3 }}>SALDO</div>
                <div style={{ fontSize: 17, fontWeight: 700, fontFamily: 'var(--font-mono)', color: (obra.saldo || 0) >= 0 ? 'var(--green)' : 'var(--red)' }}>R$ {Math.abs(obra.saldo || 0).toLocaleString('pt-BR', { minimumFractionDigits: 0 })}</div>
              </div>
            </>
          )}
        </div>
        {obra.orcamento_total && (
          <div>
            <div className="progress-track" style={{ height: 5 }}>
              <div className="progress-fill" style={{ width: `${Math.min(pct, 100)}%`, background: progressColor }} />
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 5 }}>
              <div style={{ fontSize: 11, color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>{pct.toFixed(0)}% consumido</div>
              {isAlert && <div style={{ fontSize: 11, color: 'var(--red)', fontWeight: 500 }}>Atenção ao orçamento</div>}
              {isWarning && !isAlert && <div style={{ fontSize: 11, color: 'var(--amber)' }}>Mais da metade gasta</div>}
            </div>
          </div>
        )}
      </div>
    </Link>
  )
}

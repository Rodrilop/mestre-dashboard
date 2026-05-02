'use client'

import { useEffect, useState } from 'react'
import { supabase, type Obra, type ResumoObra } from '@/lib/supabase'
import Link from 'next/link'
import { HardHat, Plus, AlertTriangle, ChevronRight, Activity } from 'lucide-react'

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
  const totalPendentes = obras.reduce((a, o) => a + (o.pendentes_confirmacao || 0), 0)

  return (
    <main className="min-h-screen" style={{ background: 'var(--bg)' }}>
      {/* Header */}
      <header style={{ borderBottom: '1px solid var(--border)', background: 'var(--bg-card)' }}>
        <div className="max-w-2xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div style={{ background: 'var(--orange)', borderRadius: 8, padding: '6px 8px' }}>
              <HardHat size={18} color="#fff" />
            </div>
            <span className="font-display text-xl" style={{ color: 'var(--text-primary)', fontWeight: 800 }}>
              MESTRE
            </span>
          </div>
          <div className="flex items-center gap-2">
            {totalPendentes > 0 && (
              <span className="badge" style={{ background: 'var(--amber-dim)', color: 'var(--amber)' }}>
                <AlertTriangle size={10} />
                {totalPendentes} pendentes
              </span>
            )}
            <span className="badge" style={{ background: 'var(--green-dim)', color: 'var(--green)' }}>
              <Activity size={10} />
              online
            </span>
          </div>
        </div>
      </header>

      <div className="max-w-2xl mx-auto px-4 py-6 space-y-6">
        {/* Total geral */}
        <div className="stagger-1 card p-5">
          <div style={{ color: 'var(--text-muted)', fontSize: 11, fontFamily: 'var(--font-mono)', letterSpacing: '0.08em', marginBottom: 8 }}>
            TOTAL COMPROMETIDO
          </div>
          <div className="font-display" style={{ fontSize: 36, fontWeight: 800, color: 'var(--text-primary)', lineHeight: 1 }}>
            {loading ? '—' : `R$ ${totalGasto.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`}
          </div>
          <div style={{ color: 'var(--text-secondary)', fontSize: 13, marginTop: 6 }}>
            em {obras.length} obra{obras.length !== 1 ? 's' : ''} ativas
          </div>
        </div>

        {/* Lista de obras */}
        <div className="stagger-2">
          <div style={{ color: 'var(--text-muted)', fontSize: 11, fontFamily: 'var(--font-mono)', letterSpacing: '0.08em', marginBottom: 12 }}>
            SUAS OBRAS
          </div>
          <div className="space-y-3">
            {loading && (
              <div className="card p-6 text-center" style={{ color: 'var(--text-muted)' }}>
                carregando...
              </div>
            )}
            {!loading && obras.length === 0 && (
              <div className="card p-8 text-center" style={{ color: 'var(--text-secondary)' }}>
                <HardHat size={32} style={{ margin: '0 auto 12px', opacity: 0.3 }} />
                <div>Nenhuma obra cadastrada ainda.</div>
                <div style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 4 }}>
                  Envie uma mensagem via WhatsApp para começar.
                </div>
              </div>
            )}
            {obras.map((obra, i) => (
              <ObraCard key={obra.obra_id} obra={obra} index={i} />
            ))}
          </div>
        </div>

        {/* WhatsApp CTA */}
        <div className="stagger-3 card-elevated p-4 flex items-center gap-3" style={{ borderColor: 'var(--orange)', borderWidth: 1 }}>
          <div style={{ fontSize: 24 }}>💬</div>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)' }}>Registrar gasto</div>
            <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>Mande uma mensagem no WhatsApp</div>
          </div>
          <ChevronRight size={16} style={{ color: 'var(--text-muted)' }} />
        </div>
      </div>
    </main>
  )
}

function ObraCard({ obra, index }: { obra: ResumoObra; index: number }) {
  const pct = obra.pct_consumido || 0
  const isAlert = pct > 80
  const isWarning = pct > 60 && pct <= 80

  const progressColor = isAlert ? 'var(--red)' : isWarning ? 'var(--amber)' : 'var(--orange)'

  return (
    <Link href={`/obra/${obra.obra_id}`} style={{ display: 'block', textDecoration: 'none' }}>
      <div className="card p-4 transition-all" style={{ cursor: 'pointer' }}
        onMouseEnter={e => (e.currentTarget.style.borderColor = 'var(--border-light)')}
        onMouseLeave={e => (e.currentTarget.style.borderColor = 'var(--border)')}>
        <div className="flex items-start justify-between mb-3">
          <div>
            <div style={{ fontWeight: 600, fontSize: 15, color: 'var(--text-primary)' }}>{obra.obra_nome}</div>
            <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 2 }}>
              {obra.total_lancamentos} lançamentos
              {obra.pendentes_confirmacao > 0 && (
                <span style={{ color: 'var(--amber)', marginLeft: 8 }}>
                  · {obra.pendentes_confirmacao} pendentes ⚠
                </span>
              )}
            </div>
          </div>
          <ChevronRight size={16} style={{ color: 'var(--text-muted)', marginTop: 2 }} />
        </div>

        {/* Valores */}
        <div className="flex gap-4 mb-3">
          <div>
            <div style={{ fontSize: 10, color: 'var(--text-muted)', fontFamily: 'var(--font-mono)', letterSpacing: '0.06em' }}>GASTO</div>
            <div style={{ fontSize: 16, fontWeight: 600, color: 'var(--text-primary)', fontFamily: 'var(--font-mono)' }}>
              R$ {(obra.total_gasto || 0).toLocaleString('pt-BR', { minimumFractionDigits: 0 })}
            </div>
          </div>
          {obra.orcamento_total && (
            <div>
              <div style={{ fontSize: 10, color: 'var(--text-muted)', fontFamily: 'var(--font-mono)', letterSpacing: '0.06em' }}>ORÇADO</div>
              <div style={{ fontSize: 16, fontWeight: 600, color: 'var(--text-secondary)', fontFamily: 'var(--font-mono)' }}>
                R$ {obra.orcamento_total.toLocaleString('pt-BR', { minimumFractionDigits: 0 })}
              </div>
            </div>
          )}
          {obra.saldo != null && (
            <div style={{ marginLeft: 'auto' }}>
              <div style={{ fontSize: 10, color: 'var(--text-muted)', fontFamily: 'var(--font-mono)', letterSpacing: '0.06em' }}>SALDO</div>
              <div style={{ fontSize: 16, fontWeight: 600, fontFamily: 'var(--font-mono)', color: obra.saldo >= 0 ? 'var(--green)' : 'var(--red)' }}>
                R$ {Math.abs(obra.saldo).toLocaleString('pt-BR', { minimumFractionDigits: 0 })}
              </div>
            </div>
          )}
        </div>

        {/* Progress bar */}
        {obra.orcamento_total && (
          <div>
            <div className="progress-track">
              <div className="progress-fill" style={{ width: `${Math.min(pct, 100)}%`, background: progressColor }} />
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 4 }}>
              <div style={{ fontSize: 11, color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
                {pct.toFixed(0)}% do orçamento
              </div>
              {isAlert && <div style={{ fontSize: 11, color: 'var(--red)' }}>⚠ Atenção ao orçamento</div>}
            </div>
          </div>
        )}
      </div>
    </Link>
  )
}

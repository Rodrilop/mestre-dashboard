import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

export const supabase = createClient(supabaseUrl, supabaseKey)

// Types
export type Obra = {
  id: string
  nome: string
  orcamento_total: number | null
  status: 'ativa' | 'pausada' | 'concluida'
  data_inicio: string | null
  data_previsao: string | null
  criado_em: string
}

export type Lancamento = {
  id: string
  obra_id: string
  tipo: 'mao_de_obra' | 'material' | 'operacional' | 'indefinido'
  categoria: string
  subcategoria: string
  valor_bruto: number | null
  valor_inferido: boolean
  descricao_original: string
  destinatario: string | null
  data_referencia: string
  confianca: 'alta' | 'media' | 'baixa'
  flag: string | null
  confirmado: boolean
  criado_em: string
}

export type ResumoObra = {
  obra_id: string
  obra_nome: string
  orcamento_total: number | null
  total_gasto: number
  saldo: number | null
  pct_consumido: number | null
  total_lancamentos: number
  pendentes_confirmacao: number
}

export type GastoPorTipo = {
  obra_id: string
  tipo: string
  total: number
  quantidade: number
}

export type GastoPorSemana = {
  obra_id: string
  semana: string
  total_semana: number
}

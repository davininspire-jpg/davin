import { useState, useEffect, useCallback } from 'react'
import { supabase, DB_READY } from '../lib/supabase'

// Local storage fallback when Supabase is not configured
const LOCAL_KEY = 'ie_clients'

function loadLocal() {
  try {
    return JSON.parse(localStorage.getItem(LOCAL_KEY) || '[]')
  } catch {
    return []
  }
}

function saveLocal(clients) {
  localStorage.setItem(LOCAL_KEY, JSON.stringify(clients))
}

let localIdCounter = Date.now()

export function useClients() {
  const [clients, setClients] = useState([])
  const [loading, setLoading] = useState(true)

  const fetchClients = useCallback(async () => {
    if (!DB_READY) {
      setClients(loadLocal())
      setLoading(false)
      return
    }
    const { data, error } = await supabase
      .from('clients')
      .select('*')
      .order('created_at', { ascending: false })
    if (!error) setClients(data || [])
    setLoading(false)
  }, [])

  useEffect(() => { fetchClients() }, [fetchClients])

  const addClient = useCallback(async (client) => {
    const now = new Date().toISOString()
    if (!DB_READY) {
      const newClient = { ...client, id: String(++localIdCounter), created_at: now, updated_at: now }
      const updated = [newClient, ...loadLocal()]
      saveLocal(updated)
      setClients(updated)
      return newClient
    }
    const { data, error } = await supabase.from('clients').insert([{
      ...client,
      assigned_trainer: client.assignedTrainer || 'Davin',
    }]).select().single()
    if (!error) { setClients(prev => [data, ...prev]); return data }
    throw error
  }, [])

  const updateClient = useCallback(async (id, updates) => {
    if (!DB_READY) {
      const updated = loadLocal().map(c => c.id === id ? { ...c, ...updates, updated_at: new Date().toISOString() } : c)
      saveLocal(updated)
      setClients(updated)
      return
    }
    const { data, error } = await supabase.from('clients').update({
      ...updates,
      updated_at: new Date().toISOString(),
    }).eq('id', id).select().single()
    if (!error) setClients(prev => prev.map(c => c.id === id ? data : c))
    else throw error
  }, [])

  const deleteClient = useCallback(async (id) => {
    if (!DB_READY) {
      const updated = loadLocal().filter(c => c.id !== id)
      saveLocal(updated)
      setClients(updated)
      return
    }
    const { error } = await supabase.from('clients').delete().eq('id', id)
    if (!error) setClients(prev => prev.filter(c => c.id !== id))
    else throw error
  }, [])

  const importClients = useCallback(async (rows) => {
    const now = new Date().toISOString()
    if (!DB_READY) {
      const newClients = rows.map(r => ({ ...r, id: String(++localIdCounter), created_at: now, updated_at: now }))
      const updated = [...newClients, ...loadLocal()]
      saveLocal(updated)
      setClients(updated)
      return newClients.length
    }
    const { data, error } = await supabase.from('clients').insert(rows).select()
    if (!error) { setClients(prev => [...(data || []), ...prev]); return data?.length || 0 }
    throw error
  }, [])

  return { clients, loading, addClient, updateClient, deleteClient, importClients, refetch: fetchClients }
}

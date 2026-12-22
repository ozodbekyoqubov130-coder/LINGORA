import 'server-only'
import { cache } from 'react'
import { requireLearner } from './supabase'
import type { Dashboard, PathLesson } from './types'

export const getDashboard = cache(async () => {
  const { db } = await requireLearner()
  const { data, error } = await db.rpc('get_dashboard')
  if (error) throw new Error(`dashboard: ${error.message}`)
  return data as Dashboard
})
export const getPath = cache(async () => {
  const { db } = await requireLearner()
  const { data, error } = await db.rpc('get_path')
  if (error) throw new Error(`path: ${error.message}`)
  return data as PathLesson[]
})

'use server'
import { revalidatePath } from 'next/cache'
import { z } from 'zod'
import { rpc, type Result } from './result'

async function change<T>(name: string, args: Record<string, unknown> = {}): Promise<Result<T>> {
  const r = await rpc<T>(name, args)
  if (r.ok) revalidatePath('/[locale]', 'layout')
  return r
}
const bad = { ok: false, error: 'invalid' } as const
const id = z.uuid(), text = z.string().max(80)

export type FriendAnswer = 'sent' | 'accepted' | 'already' | 'not_found' | 'full' | 'limit'

export async function claimMission(key: string): Promise<Result<number>> { return text.safeParse(key).success ? change('claim_mission', { p_key: key }) : bad }
export async function saveSocial(nickname: string, league: boolean): Promise<Result<null>> { return text.safeParse(nickname).success ? change('save_social', { p_nickname: nickname, p_league: !!league }) : bad }
export async function leaveSocial(): Promise<Result<null>> { return change('leave_social') }
export async function addFriend(code: string): Promise<Result<FriendAnswer>> { return text.safeParse(code).success ? change('add_friend', { p_code: code }) : bad }
export async function acceptFriend(f: string): Promise<Result<null>> { return id.safeParse(f).success ? change('accept_friend', { p_id: f }) : bad }
export async function removeFriend(f: string): Promise<Result<null>> { return id.safeParse(f).success ? change('remove_friend', { p_id: f }) : bad }
export async function renewCode(): Promise<Result<null>> { return change('renew_friend_code') }
export async function reportNickname(f: string): Promise<Result<null>> { return id.safeParse(f).success ? rpc('report_nickname', { p_id: f }) : bad }

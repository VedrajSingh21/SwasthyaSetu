import { describe, it, expect, vi } from 'vitest'
import type { PostgresJsDatabase } from 'drizzle-orm/postgres-js'
import type * as schema from '../../database/schema/index.js'
import { AuthService } from './auth.service.js'

describe('local demo phone flow', () => {
  const makeService = () => {
    const db = {
      select: vi.fn().mockReturnThis(),
      from: vi.fn().mockReturnThis(),
      where: vi.fn().mockReturnThis(),
      limit: vi.fn().mockResolvedValue([{ id: 'fixture', name: 'Fictional user', districtId: null }]),
    }
    return { service: new AuthService(db as unknown as PostgresJsDatabase<typeof schema>), db }
  }

  it('does not claim SMS delivery and returns an explicit synthetic code', async () => {
    const { service } = makeService()
    const result = await service.sendOtp('0000000000')
    expect(result).toMatchObject({ success: true, demoOtp: '123456', simulated: true })
    expect(result.message).toMatch(/no SMS was sent/)
  })

  it('requires a requested OTP, rejects wrong codes and rejects replay', async () => {
    const { service, db } = makeService()
    await expect(service.verifyOtp('0000000000', '123456')).rejects.toThrow(/not requested/)
    await service.sendOtp('0000000000')
    await expect(service.verifyOtp('0000000000', '111111')).rejects.toThrow(/incorrect/i)
    expect(db.select).not.toHaveBeenCalled()
    const result = await service.verifyOtp('0000000000', '123456')
    expect(result.user.role).toBe('PATIENT')
    expect(service.verifyToken(result.token).sub).toBe('fixture')
    await expect(service.verifyOtp('0000000000', '123456')).rejects.toThrow(/not requested/)
  })
})

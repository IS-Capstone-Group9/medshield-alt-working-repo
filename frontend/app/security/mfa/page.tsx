'use client'

import Link from 'next/link'
import { useEffect, useState, type FormEvent } from 'react'
import { createClient, isSupabaseBrowserConfigured } from '@/lib/supabase/client'
import '@/components/login.css'

type Setup = { factorId: string; secret?: string }

export default function AuthenticatorPage() {
  const configured = isSupabaseBrowserConfigured()
  const [setup, setSetup] = useState<Setup | null>(null)
  const [verified, setVerified] = useState(false)
  const [loading, setLoading] = useState(configured)
  const [ready, setReady] = useState(false)
  const [code, setCode] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    if (!configured) return
    let active = true
    async function readAuthenticator() {
      try {
        const mfa = createClient().auth.mfa
        const [assurance, factors] = await Promise.all([
          mfa.getAuthenticatorAssuranceLevel(), mfa.listFactors(),
        ])
        if (assurance.error || factors.error) throw new Error()
        if (!active) return
        setVerified(assurance.data.currentLevel === 'aal2')
        const factor = factors.data.totp.find(item => item.status === 'verified')
        if (factor) setSetup({ factorId: factor.id })
        setReady(true)
      } catch {
        if (active) setError('Could not load your authenticator. Sign in again or contact your administrator.')
      } finally {
        if (active) setLoading(false)
      }
    }
    void readAuthenticator()
    return () => { active = false }
  }, [configured])

  async function enroll() {
    if (loading || !ready) return
    setLoading(true)
    setError('')
    try {
      const result = await createClient().auth.mfa.enroll({ factorType: 'totp', issuer: 'MedShield' })
      if (result.error) throw result.error
      setSetup({ factorId: result.data.id, secret: result.data.totp.secret })
    } catch {
      setError('Authenticator setup failed. Please try again or contact your administrator.')
    } finally {
      setLoading(false)
    }
  }

  async function verify(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!setup || loading || !/^\d{6}$/.test(code)) return
    setLoading(true)
    setError('')
    try {
      const result = await createClient().auth.mfa.challengeAndVerify({ factorId: setup.factorId, code })
      if (result.error) throw result.error
      setVerified(true)
      setSetup(null)
    } catch {
      setError('Could not verify that code. Check your authenticator and try a fresh code.')
    } finally {
      setCode('')
      setLoading(false)
    }
  }

  return (
    <main className="login-form-panel">
      <section className="login-form-container" aria-labelledby="authenticator-title">
        <h1 className="login-welcome-title" id="authenticator-title">Authenticator verification</h1>
        {!configured && <p>Authenticator verification is available for Supabase accounts.</p>}
        {error && <p role="alert" className="login-error-banner">{error}</p>}
        {configured && loading && !ready && <p role="status">Checking your authenticator…</p>}
        {verified && <p role="status">Your session is verified. Return to MedShield and retry the action.</p>}
        {ready && !verified && !setup && (
          <div className="login-buttons-row">
            <button className="login-btn-primary" type="button" disabled={loading} onClick={() => void enroll()}>
              Set up authenticator
            </button>
          </div>
        )}
        {ready && !verified && setup && (
          <form className="login-form" onSubmit={verify}>
            {setup.secret && <p>Add a time-based account in your authenticator app using this private setup key. <kbd>{setup.secret}</kbd></p>}
            <label className="login-input-card" htmlFor="authenticator-code">
              <span className="login-card-label">Six-digit code</span>
              <input id="authenticator-code" className="login-card-field" inputMode="numeric" autoComplete="one-time-code"
                value={code} onChange={event => setCode(event.target.value)} pattern="[0-9]{6}" maxLength={6} required />
            </label>
            <div className="login-buttons-row">
              <button className="login-btn-primary" type="submit" disabled={loading || !/^\d{6}$/.test(code)}>Verify authenticator</button>
            </div>
          </form>
        )}
        <p><Link href="/">Back to MedShield</Link></p>
      </section>
    </main>
  )
}

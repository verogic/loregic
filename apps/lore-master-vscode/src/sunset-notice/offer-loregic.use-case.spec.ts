import { INSTALL_ACTION, LOREGIC_ID, offerLoregic, UNINSTALL_ACTION, type NoticePort } from './offer-loregic.use-case'

function portWith (installed: boolean, answers: (string | undefined)[]): NoticePort & { calls: string[] } {
  const calls: string[] = []
  let present = installed

  return {
    calls,
    isLoregicInstalled: () => present,
    ask:                async () => answers.shift(),
    install:            async id => { calls.push(`install ${id}`); present = true },
    uninstallSelf:      async () => { calls.push('uninstall') },
  }
}

describe('offerLoregic', () => {
  it('installs loregic and then uninstalls LoreMaster when the user accepts both', async () => {
    const port = portWith(false, [INSTALL_ACTION, UNINSTALL_ACTION])

    expect(await offerLoregic(port)).toBe('uninstalled')
    expect(port.calls).toEqual([`install ${LOREGIC_ID}`, 'uninstall'])
  })

  it('installs loregic and keeps LoreMaster when the user declines the uninstall', async () => {
    const port = portWith(false, [INSTALL_ACTION, undefined])

    expect(await offerLoregic(port)).toBe('installed')
    expect(port.calls).toEqual([`install ${LOREGIC_ID}`])
  })

  it('changes nothing when the user dismisses the notice', async () => {
    const port = portWith(false, [undefined])

    expect(await offerLoregic(port)).toBe('dismissed')
    expect(port.calls).toEqual([])
  })

  it('offers only the uninstall when loregic is already installed', async () => {
    const port = portWith(true, [UNINSTALL_ACTION])

    expect(await offerLoregic(port)).toBe('uninstalled')
    expect(port.calls).toEqual(['uninstall'])
  })
})

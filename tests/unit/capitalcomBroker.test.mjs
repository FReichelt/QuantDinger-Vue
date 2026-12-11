import assert from 'node:assert/strict'
import test from 'node:test'
import { readFileSync } from 'node:fs'

import capitalcomMessages from '../../src/locales/lang/capitalcom.js'
import { getExchangeDisplayName } from '../../src/utils/exchangeCredential.js'

const formSource = readFileSync(
  new URL('../../src/views/broker-accounts/components/forms/CapitalcomConnectForm.vue', import.meta.url),
  'utf8'
)

async function loadPayloadBuilder () {
  // The SFC script block is plain JS; evaluate it as an ES module.
  const script = formSource.match(/<script>([\s\S]*?)<\/script>/)[1]
  const url = 'data:text/javascript;base64,' + Buffer.from(script).toString('base64')
  return (await import(url)).buildCapitalcomPayload
}

test('Capital.com connect payload matches the backend credential schema', async () => {
  const build = await loadPayloadBuilder()
  assert.deepEqual(build({
    name: ' Demo ',
    apiKey: ' key ',
    identifier: ' me@example.com ',
    apiPassword: ' pass word ',
    environment: 'demo',
    accountId: '',
    nativeCfdProtection: false
  }), {
    name: 'Demo',
    apiKey: 'key',
    identifier: 'me@example.com',
    password: ' pass word ',
    environment: 'demo',
    accountId: '',
    nativeCfdProtection: false
  })
  assert.equal(build({ environment: 'anything' }).environment, 'demo')
  assert.equal(build({ environment: 'live' }).environment, 'live')
})

test('Capital.com broker is registered in the broker workspace', () => {
  const api = readFileSync(new URL('../../src/api/broker.js', import.meta.url), 'utf8')
  const panel = readFileSync(new URL('../../src/views/broker-accounts/components/BrokerPanel.vue', import.meta.url), 'utf8')
  const settings = readFileSync(new URL('../../src/views/settings/index.vue', import.meta.url), 'utf8')
  assert.match(api, /BROKER_IDS = \[[^\]]*'capitalcom'/)
  assert.match(api, /\/api\/capitalcom\/\$\{path\}/)
  assert.match(panel, /capitalcom: 'CapitalcomConnectForm'/)
  assert.match(settings, /brokerIds = new Set\(\[[^\]]*'capitalcom'/)
  assert.equal(getExchangeDisplayName('capitalcom'), 'Capital.com')
})

test('Capital.com copy exists for every key the UI uses', () => {
  const used = [...formSource.matchAll(/\$t\('(brokerAccounts\.capitalcom\.[\w.]+)'\)/g)].map(m => m[1])
  const required = new Set([
    ...used,
    'brokerAccounts.capitalcom.name',
    'brokerAccounts.capitalcom.helpText',
    'brokerAccounts.capitalcom.docsLabel',
    'brokerAccounts.capitalcom.authFailed',
    'brokerAccounts.capitalcom.hedgingModeEnabled',
    'brokerAccounts.badges.cfd',
    'brokerAccounts.badges.demo_available',
    'brokerAccounts.market.Forex',
    'settings.venues.name.capitalcom',
    'settings.venues.desc.capitalcom'
  ])
  const english = Object.keys(capitalcomMessages['en-US'])
  for (const [locale, messages] of Object.entries(capitalcomMessages)) {
    assert.deepEqual(Object.keys(messages).sort(), [...english].sort(), locale)
    for (const key of required) assert.ok(messages[key], `${locale} ${key}`)
  }
})

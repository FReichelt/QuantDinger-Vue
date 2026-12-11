import assert from 'node:assert/strict'
import test from 'node:test'

import {
  credentialMatchesLiveStrategy,
  supportsLiveExecutionMode
} from '../../src/utils/exchangeCredential.js'
import { parseStrategyInstrumentIdentity } from '../../src/utils/strategyInstrument.js'
import capitalcomMessages from '../../src/locales/lang/capitalcom.js'

test('CFD strategies run live only on Capital.com credentials', () => {
  const manifest = { strategyType: 'cta', markets: ['CFD'] }
  assert.equal(supportsLiveExecutionMode(manifest), true)
  assert.equal(credentialMatchesLiveStrategy(manifest, 'capitalcom'), true)
  for (const exchangeId of ['alpaca', 'ibkr', 'binance', 'forthright']) {
    assert.equal(credentialMatchesLiveStrategy(manifest, exchangeId), false)
  }
})

test('CFD instrument prefix is recognised', () => {
  const identity = parseStrategyInstrumentIdentity('CFD:US100')
  assert.equal(identity.market, 'CFD')
})

test('every language labels the CFD market and the Capital.com data section', () => {
  const keys = [
    'dashboard.analysis.market.CFD',
    'brokerAccounts.market.CFD',
    'marketContext.product.cfd',
    'settings.research.market.capitalcom',
    'settings.research.market.capitalcomDesc'
  ]
  for (const [lang, messages] of Object.entries(capitalcomMessages)) {
    for (const key of keys) {
      assert.ok(String(messages[key] || '').trim(), `${lang} is missing ${key}`)
    }
  }
})

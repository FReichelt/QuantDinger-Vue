<template>
  <a-form layout="vertical" class="broker-form">
    <a-alert
      type="info"
      show-icon
      class="capitalcom-hedging-alert"
      :message="$t('brokerAccounts.capitalcom.hedgingNotice')"
    />
    <a-form-item :label="$t('brokerAccounts.accountName')">
      <a-input v-model="form.name" :max-length="100" :disabled="disabled" :placeholder="$t('brokerAccounts.capitalcom.namePh')" />
    </a-form-item>
    <a-form-item :label="$t('brokerAccounts.capitalcom.apiKey')">
      <a-input-password v-model="form.apiKey" :disabled="disabled" :placeholder="$t('brokerAccounts.capitalcom.apiKeyPh')" autocomplete="new-password" />
    </a-form-item>
    <a-row :gutter="12">
      <a-col :xs="24" :md="12">
        <a-form-item :label="$t('brokerAccounts.capitalcom.identifier')">
          <a-input v-model="form.identifier" :disabled="disabled" :placeholder="$t('brokerAccounts.capitalcom.identifierPh')" autocomplete="username" />
        </a-form-item>
      </a-col>
      <a-col :xs="24" :md="12">
        <a-form-item :label="$t('brokerAccounts.capitalcom.apiPassword')">
          <a-input-password v-model="form.apiPassword" :disabled="disabled" :placeholder="$t('brokerAccounts.capitalcom.apiPasswordPh')" autocomplete="new-password" />
        </a-form-item>
      </a-col>
    </a-row>
    <a-row :gutter="12">
      <a-col :xs="24" :md="12">
        <a-form-item :label="$t('brokerAccounts.capitalcom.environment')">
          <a-radio-group v-model="form.environment" button-style="solid" :disabled="disabled" class="square-radio-group">
            <a-radio-button value="demo">{{ $t('brokerAccounts.capitalcom.demo') }}</a-radio-button>
            <a-radio-button value="live">{{ $t('brokerAccounts.capitalcom.live') }}</a-radio-button>
          </a-radio-group>
        </a-form-item>
      </a-col>
      <a-col :xs="24" :md="12">
        <a-form-item :label="$t('brokerAccounts.brokerAccountOptional')">
          <a-input v-model="form.accountId" :disabled="disabled" :placeholder="$t('brokerAccounts.capitalcom.accountIdPh')" />
        </a-form-item>
      </a-col>
    </a-row>
    <a-form-item>
      <a-checkbox v-model="form.nativeCfdProtection" :disabled="disabled">
        {{ $t('brokerAccounts.capitalcom.nativeProtection') }}
      </a-checkbox>
      <div class="field-hint">{{ $t('brokerAccounts.capitalcom.nativeProtectionHint') }}</div>
    </a-form-item>
    <a-alert
      v-if="form.environment === 'live'"
      type="warning"
      show-icon
      class="capitalcom-live-alert"
      :message="$t('brokerAccounts.capitalcom.liveWarning')"
    />
    <div class="form-actions">
      <a-button type="primary" :loading="loading" :disabled="!canSubmit || disabled" @click="submit">
        <a-icon type="link" /> {{ $t('brokerAccounts.connect') }}
      </a-button>
    </div>
  </a-form>
</template>

<script>
export function buildCapitalcomPayload (form) {
  return {
    name: String(form.name || '').trim(),
    apiKey: String(form.apiKey || '').trim(),
    identifier: String(form.identifier || '').trim(),
    // The API key password is sent exactly as typed: it may contain spaces.
    password: String(form.apiPassword || ''),
    environment: form.environment === 'live' ? 'live' : 'demo',
    accountId: String(form.accountId || '').trim(),
    nativeCfdProtection: !!form.nativeCfdProtection
  }
}

export default {
  name: 'CapitalcomConnectForm',
  props: {
    broker: { type: Object, required: true },
    disabled: { type: Boolean, default: false },
    loading: { type: Boolean, default: false }
  },
  data () {
    return {
      form: {
        name: '',
        apiKey: '',
        identifier: '',
        apiPassword: '',
        environment: 'demo',
        accountId: '',
        nativeCfdProtection: false
      }
    }
  },
  computed: {
    canSubmit () {
      return !!(this.form.apiKey.trim() && this.form.identifier.trim() && this.form.apiPassword)
    }
  },
  methods: {
    submit () {
      if (!this.canSubmit) return
      this.$emit('submit', buildCapitalcomPayload(this.form))
    }
  }
}
</script>

<style lang="less" scoped>
.broker-form { ::v-deep .ant-form-item-label > label { font-size: 12px; color: #595959; } }
.capitalcom-hedging-alert, .capitalcom-live-alert { margin-bottom: 16px; }
.field-hint { margin-top: 4px; font-size: 12px; line-height: 1.5; color: rgba(0, 0, 0, 0.45); }
.form-actions { display: flex; justify-content: flex-end; }
.square-radio-group ::v-deep .ant-radio-button-wrapper { border-radius: 0 !important; }
</style>

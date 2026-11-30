/**
 * Server-side & Node SDK reference module using `@paddle/paddle-node-sdk`
 * exactly as specified:
 *  - Environment.sandbox / LogLevel.verbose initialization
 *  - paddle.products.list() with ProductCollection.next()
 *  - Express `/webhooks` endpoint with express.raw({ type: 'application/json' })
 *    and paddle.webhooks.unmarshal(rawRequestBody, secretKey, signature)
 *    handling EventName.TransactionCompleted & EventName.SubscriptionUpdated
 */

import { Environment, EventName, LogLevel, Paddle } from '@paddle/paddle-node-sdk'

export function createPaddleClient({
  apiKey = process.env.PADDLE_API_KEY || 'pdl_sdbx_apikey_ghostvilla_demo',
  sandbox = process.env.NODE_ENV !== 'production',
  verbose = true,
} = {}) {
  return new Paddle(apiKey, {
    environment: sandbox ? Environment.sandbox : Environment.production,
    logLevel: verbose ? LogLevel.verbose : LogLevel.error,
  })
}

/**
 * List first page of products from Paddle catalog using ProductCollection.next()
 */
export async function listPaddleProducts(paddleClient) {
  const paddle = paddleClient || createPaddleClient()
  const productCollection = paddle.products.list()
  const firstPage = await productCollection.next()
  return firstPage
}

/**
 * Unmarshal and handle a Paddle webhook payload (`paddle-signature` header).
 * Matches the Express `/webhooks` handler specification.
 */
export async function handlePaddleWebhook({
  rawRequestBody,
  signature = '',
  secretKey = process.env.PADDLE_WEBHOOK_SECRET || 'pdl_ntfset_sdbx_ghostvilla_secret',
  paddleClient,
  onTransactionCompleted,
  onSubscriptionUpdated,
} = {}) {
  const paddle = paddleClient || createPaddleClient()
  const eventData = await paddle.webhooks.unmarshal(
    rawRequestBody,
    secretKey,
    signature,
  )

  switch (eventData.eventType) {
    case EventName.TransactionCompleted:
      if (typeof onTransactionCompleted === 'function') {
        await onTransactionCompleted(eventData)
      }
      break
    case EventName.SubscriptionUpdated:
      if (typeof onSubscriptionUpdated === 'function') {
        await onSubscriptionUpdated(eventData)
      }
      break
    default:
      break
  }

  return eventData
}

/**
 * Express webhook route binder matching:
 * app.post('/webhooks', express.raw({ type: 'application/json' }), async (req, res) => { ... })
 */
export function registerExpressPaddleWebhook(app, expressLib) {
  const paddle = createPaddleClient()
  app.post(
    '/webhooks',
    expressLib.raw({ type: 'application/json' }),
    async (req, res) => {
      const signature = req.headers['paddle-signature'] || ''
      const rawRequestBody = req.body.toString()
      const secretKey = process.env.PADDLE_WEBHOOK_SECRET || ''

      try {
        const eventData = await paddle.webhooks.unmarshal(
          rawRequestBody,
          secretKey,
          signature,
        )
        switch (eventData.eventType) {
          case EventName.TransactionCompleted:
            // Provision room booking access & send receipt
            break
          case EventName.SubscriptionUpdated:
            // Sync subscription to database
            break
          default:
            break
        }
        res.status(200).send('ok')
      } catch {
        res.status(400).send('invalid signature')
      }
    },
  )
}

import { Hono } from 'hono'
import { upgradeWebSocket } from 'hono/bun'
import Twilio from 'twilio'

const app = new Hono()

const port = 8091
const ngrokUrl = 'https://landed-district-moonlight.ngrok-free.dev'

const VoiceResponse = Twilio.twiml.VoiceResponse

// Twilio Voice webhook
app.post('/twilio/voice', async (c) => {
  const response = new VoiceResponse()

  response.say(
    {
      voice: 'alice',
    },
    'Hello. Your AI agent is now connected.'
  )

  response.pause({ length: 1 })

  response.say('This webhook is working successfully.')

  return c.text(response.toString(), 200, {
    'Content-Type': 'text/xml',
  })
})

// WebSocket endpoint for real-time communication
app.get('/ws', upgradeWebSocket((c) => ({
  onOpen(evt: any, ws: any) {
    console.log('WebSocket connection opened')
    ws.send(JSON.stringify({
      type: 'connection',
      message: 'Connected to AI agent',
      timestamp: new Date().toISOString(),
    }))
  },
  onMessage(evt: any, ws: any) {
    const message = evt.data
    console.log('Received from client:', message)

    // Echo the message back with a timestamp
    ws.send(JSON.stringify({
      type: 'message',
      data: message,
      timestamp: new Date().toISOString(),
    }))
  },
  onClose() {
    console.log('WebSocket connection closed')
  },
})))

// Health check endpoint
app.get('/health', (c) => {
  return c.json({
    status: 'ok',
    ngrokUrl: ngrokUrl,
    wsUrl: `${ngrokUrl}/ws`,
    port: port,
  })
})

console.log(`
✓ Server running on http://localhost:${port}
✓ Ngrok tunnel: ${ngrokUrl}
✓ WebSocket URL: ${ngrokUrl}/ws
✓ Health check: http://localhost:${port}/health
`)

export default app
 
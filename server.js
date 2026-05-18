(async () => {
  try {
    const expressMod = await import('express')
    const corsMod = await import('cors')
    const bodyParserMod = await import('body-parser')
    const uuidMod = await import('uuid')

    const express = expressMod.default || expressMod
    const cors = corsMod.default || corsMod
    const bodyParser = bodyParserMod.default || bodyParserMod
    const { v4: uuidv4 } = uuidMod

    const app = express()
    app.use(cors())
    app.use(bodyParser.json())

    // Simple in-memory sample notifications for local testing
    const SAMPLE_NOTIFICATIONS = [
      { ID: uuidv4(), Type: 'Placement', Message: 'Advanced Micro Devices Inc. hiring', Timestamp: '2026-04-22T17:49:42' },
      { ID: uuidv4(), Type: 'Result', Message: 'project-review', Timestamp: '2026-04-22T17:50:18' },
      { ID: uuidv4(), Type: 'Event', Message: 'tech-fest', Timestamp: '2026-04-22T17:50:06' },
      { ID: uuidv4(), Type: 'Result', Message: 'external', Timestamp: '2026-04-22T17:50:30' },
      { ID: uuidv4(), Type: 'Placement', Message: 'CSX Corporation hiring', Timestamp: '2026-04-22T17:51:18' },
      { ID: uuidv4(), Type: 'Result', Message: 'mid-sem', Timestamp: '2026-04-22T17:51:30' }
    ]

    // in-memory seen set for demo
    const seen = new Set()

    // GET /notifications?limit=10&page=1&notification_type=Placement
    app.get('/notifications', (req, res) => {
      try {
        let items = SAMPLE_NOTIFICATIONS.slice()
        const notification_type = req.query.notification_type
        if (notification_type) {
          items = items.filter(n => n.Type === notification_type)
        }
        // sort by timestamp descending for demo
        items.sort((a, b) => Date.parse(b.Timestamp) - Date.parse(a.Timestamp))

        const limit = Math.max(1, Math.min(100, parseInt(req.query.limit) || 10))
        const page = Math.max(1, parseInt(req.query.page) || 1)
        const start = (page - 1) * limit
        const pageItems = items.slice(start, start + limit)

        // attach local seen marker
        const resp = { notifications: pageItems.map(n => ({ ...n })) }
        res.json(resp)
      } catch (e) {
        console.error(e)
        res.status(500).json({ error: String(e) })
      }
    })

    // mark-read
    app.post('/notifications/mark-read', (req, res) => {
      const ids = Array.isArray(req.body.ids) ? req.body.ids : []
      ids.forEach(id => seen.add(id))
      res.json({ ok: true, marked: ids })
    })

    // mark-unread
    app.post('/notifications/mark-unread', (req, res) => {
      const ids = Array.isArray(req.body.ids) ? req.body.ids : []
      ids.forEach(id => seen.delete(id))
      res.json({ ok: true, unmarked: ids })
    })

    // helper to read seen
    app.get('/notifications/seen', (req, res) => {
      res.json({ seen: Array.from(seen) })
    })

    const port = 4000
    app.listen(port, () => console.log(`Mock server listening on http://localhost:${port}`))
  } catch (err) {
    console.error('Failed to start mock server:', err)
  }
})()

import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import { v4 as uuidv4 } from 'uuid';

const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: { origin: '*', methods: ['GET', 'POST'] },
});

app.use(cors());
app.use(express.json());

// USM campus center (simulated proximity zone)
const CAMPUS_CENTER = { lat: 5.3565, lng: 100.2965 };
const DEFAULT_RADIUS_KM = 2;

const publicOrders = new Map();
const chatMessages = new Map();

function haversineKm(lat1, lng1, lat2, lng2) {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function getNearbyOrders(userLat, userLng, radiusKm = DEFAULT_RADIUS_KM) {
  return Array.from(publicOrders.values())
    .filter((order) => order.status === 'open')
    .filter((order) => {
      const dist = haversineKm(userLat, userLng, order.location.lat, order.location.lng);
      return dist <= radiusKm;
    })
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
}

function broadcastNearbyOrders() {
  for (const socket of io.sockets.sockets.values()) {
    const { lat, lng, radius } = socket.data || {};
    if (lat == null || lng == null) continue;
    const orders = getNearbyOrders(lat, lng, radius ?? DEFAULT_RADIUS_KM);
    socket.emit('nearby_orders_updated', orders);
  }
}

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, orders: publicOrders.size });
});

app.get('/api/orders/nearby', (req, res) => {
  const lat = parseFloat(req.query.lat) || CAMPUS_CENTER.lat;
  const lng = parseFloat(req.query.lng) || CAMPUS_CENTER.lng;
  const radius = parseFloat(req.query.radius) || DEFAULT_RADIUS_KM;
  res.json(getNearbyOrders(lat, lng, radius));
});

app.get('/api/orders/:id', (req, res) => {
  const order = publicOrders.get(req.params.id);
  if (!order) return res.status(404).json({ error: 'Order not found' });
  const messages = chatMessages.get(req.params.id) || [];
  res.json({ order, messages });
});

io.on('connection', (socket) => {
  console.log(`Client connected: ${socket.id}`);

  socket.on('get_nearby_orders', ({ lat, lng, radius }) => {
    const userLat = lat ?? CAMPUS_CENTER.lat;
    const userLng = lng ?? CAMPUS_CENTER.lng;
    const userRadius = radius ?? DEFAULT_RADIUS_KM;
    socket.data = { lat: userLat, lng: userLng, radius: userRadius };
    const orders = getNearbyOrders(userLat, userLng, userRadius);
    socket.emit('nearby_orders', orders);
  });

  socket.on('create_public_order', (payload, callback) => {
    const id = uuidv4();
    const order = {
      id,
      creatorId: payload.userId,
      creatorName: payload.userName,
      restaurant: payload.restaurant,
      items: payload.items || [],
      deliveryLocation: payload.deliveryLocation,
      estimatedDelivery: payload.estimatedDelivery,
      notes: payload.notes || '',
      location: payload.location || CAMPUS_CENTER,
      radiusKm: payload.radiusKm || DEFAULT_RADIUS_KM,
      participants: [
        {
          userId: payload.userId,
          userName: payload.userName,
          joinedAt: new Date().toISOString(),
        },
      ],
      itemProgress: payload.items?.map((item) => ({
        name: item.qty > 1 ? `${item.qty}× ${item.name}` : item.name,
        addedBy: payload.userName,
        status: 'pending',
      })) || [],
      status: 'open',
      createdAt: new Date().toISOString(),
    };

    publicOrders.set(id, order);
    chatMessages.set(id, [
      {
        id: uuidv4(),
        orderId: id,
        userId: 'system',
        userName: 'System',
        text: `${payload.userName} started a public group order at ${payload.restaurant}!`,
        timestamp: new Date().toISOString(),
        type: 'system',
      },
    ]);

    broadcastNearbyOrders();
    socket.join(`order:${id}`);
    socket.join(`chat:${id}`);

    if (typeof callback === 'function') callback({ success: true, order });
    io.emit('order_created', order);
  });

  socket.on('join_public_order', ({ orderId, userId, userName }, callback) => {
    const order = publicOrders.get(orderId);
    if (!order) {
      if (typeof callback === 'function') callback({ success: false, error: 'Order not found' });
      return;
    }
    if (order.status !== 'open') {
      if (typeof callback === 'function') callback({ success: false, error: 'Order is closed' });
      return;
    }

    const alreadyJoined = order.participants.some((p) => p.userId === userId);
    if (!alreadyJoined) {
      order.participants.push({
        userId,
        userName,
        joinedAt: new Date().toISOString(),
      });

      const joinMsg = {
        id: uuidv4(),
        orderId,
        userId: 'system',
        userName: 'System',
        text: `${userName} joined the group order!`,
        timestamp: new Date().toISOString(),
        type: 'system',
      };
      const msgs = chatMessages.get(orderId) || [];
      msgs.push(joinMsg);
      chatMessages.set(orderId, msgs);

      io.to(`chat:${orderId}`).emit('new_message', joinMsg);
    }

    publicOrders.set(orderId, order);
    socket.join(`order:${orderId}`);
    socket.join(`chat:${orderId}`);

    broadcastNearbyOrders();
    io.to(`order:${orderId}`).emit('order_updated', order);

    if (typeof callback === 'function') {
      callback({ success: true, order, messages: chatMessages.get(orderId) || [] });
    }
  });

  socket.on('join_chat_room', ({ orderId }) => {
    socket.join(`chat:${orderId}`);
    socket.join(`order:${orderId}`);
    const messages = chatMessages.get(orderId) || [];
    socket.emit('chat_history', messages);
  });

  socket.on('send_message', ({ orderId, userId, userName, text }) => {
    if (!text?.trim()) return;

    const message = {
      id: uuidv4(),
      orderId,
      userId,
      userName,
      text: text.trim(),
      timestamp: new Date().toISOString(),
      type: 'user',
    };

    const msgs = chatMessages.get(orderId) || [];
    msgs.push(message);
    chatMessages.set(orderId, msgs);

    io.to(`chat:${orderId}`).emit('new_message', message);
  });

  socket.on('add_item', ({ orderId, userId, userName, itemName }) => {
    const order = publicOrders.get(orderId);
    if (!order) return;

    order.itemProgress.push({
      name: itemName,
      addedBy: userName,
      status: 'pending',
    });

    publicOrders.set(orderId, order);
    io.to(`order:${orderId}`).emit('order_updated', order);
    broadcastNearbyOrders();

    const msg = {
      id: uuidv4(),
      orderId,
      userId: 'system',
      userName: 'System',
      text: `${userName} added "${itemName}" to the order.`,
      timestamp: new Date().toISOString(),
      type: 'system',
    };
    const msgs = chatMessages.get(orderId) || [];
    msgs.push(msg);
    chatMessages.set(orderId, msgs);
    io.to(`chat:${orderId}`).emit('new_message', msg);
  });

  socket.on('update_item_status', ({ orderId, itemIndex, status }) => {
    const order = publicOrders.get(orderId);
    if (!order || !order.itemProgress[itemIndex]) return;

    order.itemProgress[itemIndex].status = status;
    publicOrders.set(orderId, order);
    io.to(`order:${orderId}`).emit('order_updated', order);
    broadcastNearbyOrders();
  });

  socket.on('place_order', ({ orderId, userId }, callback) => {
    const order = publicOrders.get(orderId);
    if (!order || order.creatorId !== userId) {
      if (typeof callback === 'function') callback({ success: false, error: 'Not allowed' });
      return;
    }
    if (order.status !== 'open') {
      if (typeof callback === 'function') callback({ success: false, error: 'Order already placed' });
      return;
    }
    if (!order.itemProgress?.length) {
      if (typeof callback === 'function') callback({ success: false, error: 'Add items before placing' });
      return;
    }

    order.status = 'placed';
    order.itemProgress = order.itemProgress.map((item) => ({
      ...item,
      status: 'confirmed',
    }));
    publicOrders.set(orderId, order);

    const msg = {
      id: uuidv4(),
      orderId,
      userId: 'system',
      userName: 'System',
      text: `${order.creatorName} placed the group order — heading to the restaurant!`,
      timestamp: new Date().toISOString(),
      type: 'system',
    };
    const msgs = chatMessages.get(orderId) || [];
    msgs.push(msg);
    chatMessages.set(orderId, msgs);

    io.to(`chat:${orderId}`).emit('new_message', msg);
    io.to(`order:${orderId}`).emit('order_updated', order);
    broadcastNearbyOrders();

    if (typeof callback === 'function') callback({ success: true, order });
  });

  socket.on('close_order', ({ orderId, userId }) => {
    const order = publicOrders.get(orderId);
    if (!order || order.creatorId !== userId) return;

    order.status = 'closed';
    publicOrders.set(orderId, order);

    const msg = {
      id: uuidv4(),
      orderId,
      userId: 'system',
      userName: 'System',
      text: 'This group order has been closed.',
      timestamp: new Date().toISOString(),
      type: 'system',
    };
    const msgs = chatMessages.get(orderId) || [];
    msgs.push(msg);
    chatMessages.set(orderId, msgs);

    io.to(`chat:${orderId}`).emit('new_message', msg);
    io.to(`order:${orderId}`).emit('order_updated', order);
    broadcastNearbyOrders();
  });

  socket.on('delete_order', ({ orderId, userId }, callback) => {
    const order = publicOrders.get(orderId);
    if (!order || order.creatorId !== userId) {
      if (typeof callback === 'function') callback({ success: false, error: 'Not allowed' });
      return;
    }

    publicOrders.delete(orderId);
    chatMessages.delete(orderId);

    io.to(`order:${orderId}`).emit('order_deleted', { orderId });
    broadcastNearbyOrders();

    if (typeof callback === 'function') callback({ success: true });
  });

  socket.on('disconnect', () => {
    console.log(`Client disconnected: ${socket.id}`);
  });
});

const PORT = process.env.PORT || 3001;
httpServer.listen(PORT, () => {
  console.log(`Foodpanda PPGO/RCGS server running on http://localhost:${PORT}`);
});

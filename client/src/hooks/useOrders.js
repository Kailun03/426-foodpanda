import { useEffect, useState } from 'react';
import { useSocket } from '../context/SocketContext';
import { useUser } from '../context/UserContext';

export function useNearbyOrders() {
  const { socket, connected } = useSocket();
  const { user } = useUser();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!socket || !connected) return;

    const fetchOrders = () => {
      socket.emit(
        'get_nearby_orders',
        { lat: user.location.lat, lng: user.location.lng, radius: 2 },
        () => {}
      );
    };

    const onNearby = (data) => {
      setOrders(data);
      setLoading(false);
    };

    const onRefresh = () => fetchOrders();

    socket.on('nearby_orders', onNearby);
    socket.on('nearby_orders_updated', onNearby);
    socket.on('order_created', onRefresh);
    socket.on('order_updated', onRefresh);
    socket.on('order_deleted', onRefresh);

    fetchOrders();

    return () => {
      socket.off('nearby_orders', onNearby);
      socket.off('nearby_orders_updated', onNearby);
      socket.off('order_created', onRefresh);
      socket.off('order_updated', onRefresh);
      socket.off('order_deleted', onRefresh);
    };
  }, [socket, connected, user]);

  return { orders, loading };
}

export function useGroupOrder(orderId) {
  const { socket } = useSocket();
  const { user } = useUser();
  const [order, setOrder] = useState(null);
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!socket || !orderId) return;

    fetch(`/api/orders/${orderId}`)
      .then((r) => r.json())
      .then((data) => {
        if (data.order) setOrder(data.order);
        if (data.messages) setMessages(data.messages);
        setLoading(false);
      })
      .catch(() => setLoading(false));

    socket.emit('join_chat_room', { orderId });

    socket.emit(
      'join_public_order',
      { orderId, userId: user.id, userName: user.name },
      (res) => {
        if (res?.success) {
          setOrder(res.order);
          setMessages(res.messages || []);
        }
      }
    );

    const onOrderUpdated = (updated) => {
      if (updated.id === orderId) setOrder(updated);
    };

    const onNewMessage = (msg) => {
      if (msg.orderId === orderId) {
        setMessages((prev) => {
          if (prev.some((m) => m.id === msg.id)) return prev;
          return [...prev, msg];
        });
      }
    };

    const onChatHistory = (history) => {
      if (history?.length) setMessages(history);
    };

    const onOrderDeleted = ({ orderId: deletedId }) => {
      if (deletedId === orderId) setOrder(null);
    };

    socket.on('order_updated', onOrderUpdated);
    socket.on('order_deleted', onOrderDeleted);
    socket.on('new_message', onNewMessage);
    socket.on('chat_history', onChatHistory);

    return () => {
      socket.off('order_updated', onOrderUpdated);
      socket.off('order_deleted', onOrderDeleted);
      socket.off('new_message', onNewMessage);
      socket.off('chat_history', onChatHistory);
    };
  }, [socket, orderId, user]);

  const sendMessage = (text) => {
    socket?.emit('send_message', {
      orderId,
      userId: user.id,
      userName: user.name,
      text,
    });
  };

  const addItem = (itemName) => {
    socket?.emit('add_item', {
      orderId,
      userId: user.id,
      userName: user.name,
      itemName,
    });
  };

  const closeOrder = () => {
    socket?.emit('close_order', { orderId, userId: user.id });
  };

  const deleteOrder = (onDone) => {
    socket?.emit('delete_order', { orderId, userId: user.id }, (res) => {
      if (res?.success) onDone?.();
    });
  };

  const placeOrder = (onDone) => {
    socket?.emit('place_order', { orderId, userId: user.id }, (res) => {
      if (res?.success && res.order) setOrder(res.order);
      onDone?.(res);
    });
  };

  return { order, messages, loading, sendMessage, addItem, closeOrder, deleteOrder, placeOrder, user };
}

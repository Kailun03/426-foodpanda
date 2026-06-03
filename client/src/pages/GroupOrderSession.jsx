import { useState, useRef, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import Header from '../components/Header';
import { useGroupOrder } from '../hooks/useOrders';

const QUICK_ITEMS = ['Spicy McChicken', 'Coke Zero', 'Apple Pie', 'Nuggets 6pc'];

export default function GroupOrderSession() {
  const { orderId } = useParams();
  const navigate = useNavigate();
  const { order, messages, loading, sendMessage, addItem, deleteOrder, user } = useGroupOrder(orderId);
  const [activeTab, setActiveTab] = useState('chat');
  const [messageText, setMessageText] = useState('');
  const [newItem, setNewItem] = useState('');
  const chatEndRef = useRef(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = (e) => {
    e.preventDefault();
    if (!messageText.trim()) return;
    sendMessage(messageText);
    setMessageText('');
  };

  const handleAddItem = () => {
    if (!newItem.trim()) return;
    addItem(newItem.trim());
    setNewItem('');
  };

  if (loading) {
    return (
      <div className="page sub-page">
        <Header showBack title="Group Session" onBack={() => navigate('/public-group-orders')} />
        <div className="loading-state">Joining session...</div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="page sub-page">
        <Header showBack title="Group Session" onBack={() => navigate('/public-group-orders')} />
        <div className="empty-state">
          <p>Order not found.</p>
          <button type="button" className="btn-primary" onClick={() => navigate('/public-group-orders')}>
            Back to feed
          </button>
        </div>
      </div>
    );
  }

  const isCreator = order.creatorId === user.id;

  return (
    <div className="page session-page">
      <Header
        showBack
        title={order.restaurant}
        onBack={() => navigate('/public-group-orders')}
      />

      <div className="session-info">
        <div className="session-status">
          <span className={`status-badge status-${order.status}`}>{order.status}</span>
          <span>{order.participants.length} participants</span>
        </div>
        <div className="session-details">
          <div><strong>📍 Delivery:</strong> {order.deliveryLocation}</div>
          <div><strong>⏱ ETA:</strong> {order.estimatedDelivery}</div>
          {order.notes && <div><strong>📝 Notes:</strong> {order.notes}</div>}
        </div>
      </div>

      <div className="session-tabs">
        <button
          type="button"
          className={activeTab === 'order' ? 'active' : ''}
          onClick={() => setActiveTab('order')}
        >
          Order Items
        </button>
        <button
          type="button"
          className={activeTab === 'chat' ? 'active' : ''}
          onClick={() => setActiveTab('chat')}
        >
          Group Chat
          <span className="tab-badge">RCGS</span>
        </button>
      </div>

      {activeTab === 'order' ? (
        <div className="order-tab-content">
          <div className="participants-list">
            <h4>Participants</h4>
            <div className="participant-chips">
              {order.participants.map((p) => (
                <span key={p.userId} className="participant-chip">
                  {p.userName}
                  {p.userId === order.creatorId && ' (host)'}
                </span>
              ))}
            </div>
          </div>

          <div className="items-list">
            <h4>Items ({order.itemProgress?.length || 0})</h4>
            {order.itemProgress?.map((item, i) => (
              <div key={i} className="order-item-row">
                <div>
                  <strong>{item.name}</strong>
                  <span className="added-by">by {item.addedBy}</span>
                </div>
                <span className={`item-status status-${item.status}`}>{item.status}</span>
              </div>
            ))}
          </div>

          {order.status === 'open' && (
            <div className="add-item-section">
              <h4>Add Item</h4>
              <div className="quick-items">
                {QUICK_ITEMS.map((item) => (
                  <button key={item} type="button" className="quick-item-btn" onClick={() => addItem(item)}>
                    + {item}
                  </button>
                ))}
              </div>
              <div className="add-item-row">
                <input
                  type="text"
                  value={newItem}
                  onChange={(e) => setNewItem(e.target.value)}
                  placeholder="Custom item name..."
                  onKeyDown={(e) => e.key === 'Enter' && handleAddItem()}
                />
                <button type="button" className="btn-primary" onClick={handleAddItem}>Add</button>
              </div>
            </div>
          )}

          {isCreator && order.status === 'open' && (
            <button
              type="button"
              className="btn-danger btn-full"
              onClick={() => {
                if (window.confirm('Delete this public group order? This cannot be undone.')) {
                  deleteOrder(() => navigate('/public-group-orders'));
                }
              }}
            >
              Delete Group Order
            </button>
          )}
        </div>
      ) : (
        <div className="chat-tab-content">
          <div className="rcgs-banner">
            Real-time Collaborative Group Session — messages sync instantly across all participants
          </div>
          <div className="chat-messages">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`chat-message ${msg.type === 'system' ? 'system' : ''} ${
                  msg.userId === user.id ? 'own' : ''
                }`}
              >
                {msg.type !== 'system' && (
                  <span className="msg-author">{msg.userName}</span>
                )}
                <div className="msg-bubble">{msg.text}</div>
                <span className="msg-time">
                  {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
            ))}
            <div ref={chatEndRef} />
          </div>

          {order.status === 'open' ? (
            <form className="chat-input-bar" onSubmit={handleSend}>
              <input
                type="text"
                value={messageText}
                onChange={(e) => setMessageText(e.target.value)}
                placeholder="Coordinate delivery, payment, food choices..."
              />
              <button type="submit" className="send-btn" disabled={!messageText.trim()}>
                ➤
              </button>
            </form>
          ) : (
            <div className="chat-closed">Chat closed — order has ended</div>
          )}
        </div>
      )}
    </div>
  );
}

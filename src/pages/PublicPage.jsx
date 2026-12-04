import ChatBox from '../components/ChatBox.jsx';
import OrderForm from '../components/OrderForm.jsx';

export default function PublicPage() {
  return (
    <div className="space-y-6">
      <OrderForm />
      <ChatBox />
    </div>
  );
}

import { useEffect, useState } from 'react';
import { useLocation } from 'react-router';

import { api } from '../api/index.js';
import ChatBox from '../components/ChatBox.jsx';
import FolderCard3D from '../components/FolderCard3D.jsx';
import OrderConfirmation from '../components/OrderConfirmation.jsx';
import OrderForm from '../components/OrderForm.jsx';

export default function PublicPage({ apiClient = api, orderOpenSignal = 0 }) {
  const location = useLocation();
  const incomingPreset = location.state?.orderPreset ?? null;

  const [isFormOpen, setIsFormOpen] = useState(() => Boolean(incomingPreset));
  const [formPreset, setFormPreset] = useState(() => incomingPreset);
  const [confirmedOrder, setConfirmedOrder] = useState(null);

  useEffect(() => {
    if (location.state?.orderPreset) {
      setConfirmedOrder(null);
      setFormPreset({ ...location.state.orderPreset, _appliedAt: Date.now() });
      setIsFormOpen(true);
    }
  }, [location.state]);

  useEffect(() => {
    if (orderOpenSignal > 0) {
      setConfirmedOrder(null);
      setIsFormOpen(true);
    }
  }, [orderOpenSignal]);

  function handleOpenForm() {
    setConfirmedOrder(null);
    setIsFormOpen(true);
  }

  function handleToggleForm() {
    setConfirmedOrder(null);
    setIsFormOpen((open) => !open);
  }

  function handleCloseForm() {
    setIsFormOpen(false);
  }

  function handleAutofillFromChat(preset) {
    setConfirmedOrder(null);
    setFormPreset({ ...preset, _appliedAt: Date.now() });
    setIsFormOpen(true);
  }

  function handleOrderSuccess(createdOrder) {
    setConfirmedOrder(createdOrder);
    setIsFormOpen(false);
  }

  function handleResetConfirmation() {
    setConfirmedOrder(null);
    setIsFormOpen(false);
  }

  if (confirmedOrder) {
    return (
      <div className="mx-auto flex min-h-[calc(100vh-84px)] w-full max-w-[1152px] flex-col items-center justify-center px-[20px] pt-6 pb-28 md:px-[32px] md:py-12">
        <OrderConfirmation order={confirmedOrder} onReset={handleResetConfirmation} />
      </div>
    );
  }

  return (
    <div
      data-testid="order-page-container"
      className="mx-auto flex min-h-[calc(100vh-84px)] w-full max-w-[1152px] flex-col justify-between gap-[24px] px-[20px] pt-[16px] pb-28 md:px-[32px] md:pt-8 md:pb-8"
    >
      <div className="flex flex-1 flex-col justify-center">
        {!isFormOpen ? (
          /* 15:13 Mobile (max-w-350px stacked gap-24px) & 36:25 Desktop (max-w-896px grid-cols-2 gap-48px) */
          <section
            aria-label="Menu utama pemesanan"
            className="mx-auto grid w-full max-w-[350px] grid-cols-1 gap-[24px] sm:max-w-[424px] lg:max-w-[896px] lg:grid-cols-2 lg:gap-[48px] lg:py-8"
          >
            <FolderCard3D
              title="Formulir Pemesanan"
              hint="Ketuk untuk pemesanan"
              headingAs="h1"
              testId="folder-form"
              ariaExpanded={false}
              ariaControls="order-form-card"
              onClick={handleOpenForm}
            />
            <FolderCard3D
              title="Daftar Harga"
              hint="Ketuk untuk melihat daftar harga"
              headingAs="h2"
              testId="folder-harga"
              to="/harga"
            />
          </section>
        ) : (
          /* 46:13 Mobile (max-w-350px) & 51:24 Desktop (max-w-1088px grid-cols-12 gap-48px: col-span-5 Folder + col-span-7 Form) */
          <section
            aria-label="Area formulir pemesanan"
            className="mx-auto grid w-full max-w-[350px] grid-cols-1 items-start gap-8 sm:max-w-[480px] lg:max-w-[1088px] lg:grid-cols-12 lg:gap-[48px] lg:py-4"
          >
            <div className="hidden lg:col-span-5 lg:flex lg:pt-[16px]">
              <FolderCard3D
                title="Formulir Pemesanan"
                headingAs="h1"
                testId="folder-form-desktop-active"
                ariaExpanded={true}
                ariaControls="order-form-card"
                onClick={handleToggleForm}
              />
            </div>
            <div className="w-full lg:col-span-7">
              <OrderForm
                apiClient={apiClient}
                preset={formPreset}
                onClose={handleCloseForm}
                onOrderSuccess={handleOrderSuccess}
              />
            </div>
          </section>
        )}
      </div>

      <ChatBox apiClient={apiClient} onAutofillOrder={handleAutofillFromChat} />
    </div>
  );
}

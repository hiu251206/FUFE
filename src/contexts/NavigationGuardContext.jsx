import { createContext, useContext, useState, useCallback, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import PopupModal from '../components/common/PopupModal';

const NavigationGuardContext = createContext();

export function useNavigationGuard() {
  return useContext(NavigationGuardContext);
}

const DEFAULT_MESSAGE =
  'Bạn chưa hoàn thành xong bài học / bài kiểm tra hiện tại. Bạn có chắc chắn muốn thoát không?';

export function NavigationGuardProvider({ children }) {
  const navigate = useNavigate();
  const isBlockedRef = useRef(false);
  const messageRef = useRef(DEFAULT_MESSAGE);
  const [pendingExit, setPendingExit] = useState(null); // { action, message }

  const setGuard = useCallback((blocked, message = DEFAULT_MESSAGE) => {
    isBlockedRef.current = blocked;
    messageRef.current = message || DEFAULT_MESSAGE;
  }, []);

  const requestExit = useCallback((action) => {
    if (isBlockedRef.current) {
      setPendingExit({ action, message: messageRef.current });
    } else {
      action();
    }
  }, []);

  const navigateWithConfirm = useCallback(
    (to) => {
      requestExit(() => navigate(to));
    },
    [requestExit, navigate]
  );

  const handleConfirmExit = () => {
    const action = pendingExit?.action;
    isBlockedRef.current = false;
    setPendingExit(null);
    if (action) action();
  };

  return (
    <NavigationGuardContext.Provider value={{ setGuard, requestExit, navigateWithConfirm }}>
      {children}

      <PopupModal
        isOpen={!!pendingExit}
        mode="confirm"
        variant="danger"
        title="Xác nhận thoát"
        message={pendingExit?.message || DEFAULT_MESSAGE}
        confirmLabel="Thoát"
        cancelLabel="Ở lại"
        onConfirm={handleConfirmExit}
        onClose={() => setPendingExit(null)}
      />
    </NavigationGuardContext.Provider>
  );
}

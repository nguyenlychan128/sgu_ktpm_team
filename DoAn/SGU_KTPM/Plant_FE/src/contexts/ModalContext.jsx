import React, { createContext, useState, useContext } from "react";
import { useNavigate } from "react-router-dom";

const ModalContext = createContext();
export const useModal = () => useContext(ModalContext);

export const ModalProvider = ({ children }) => {
  const [modal, setModal] = useState({ open: false, message: "", redirect: null });
  const navigate = useNavigate();

  const showModal = (message, redirect = null) => {
    setModal({ open: true, message, redirect });
  };

  const closeModal = () => {
    if (modal.redirect) {
      navigate(modal.redirect);   // 👉 chuyển trang nếu có redirect
    }
    setModal({ open: false, message: "", redirect: null });
  };

  return (
    <ModalContext.Provider value={{ showModal, closeModal }}>
      {children}
      {modal.open && (
        <div className="modal__overlay" >
          <div className="modal__box">
            <div className="modal__message">{modal.message.split(".").map((line, idx) =>
              line.trim() && <p key={idx}>{line}</p>
            )}</div>
            <button className="btn modal__btn" onClick={closeModal} >OK</button>
          </div>
        </div>
      )}
    </ModalContext.Provider>
  );
};



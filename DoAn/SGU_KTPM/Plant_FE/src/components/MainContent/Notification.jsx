import { useEffect, useState } from "react";

const Notification = ({ message, duration = 3000, position = "center" }) => {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (message) {
      setVisible(true);

      // Tự động ẩn sau duration ms
      const timer = setTimeout(() => {
        setVisible(false);
      }, duration);

      return () => clearTimeout(timer);
    }
  }, [message, duration]);

  return (
    <div className={`notification ${visible ? "show" : ""} ${position}`}>
      {message}
    </div>
  );
};

export default Notification;

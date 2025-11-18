import { useNavigate } from "react-router-dom";
import Button from "./Button";
import axios from "axios";

const LogoutButton = ({ label = "Logout", className = "" }) => {
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await axios.post(
        "http://localhost:5000/logout",
        {},
        { withCredentials: true }
      );
    } catch (error) {
      console.warn("Logout failed", error);
    } finally {
      navigate("/");
    }
  };

  return (
    <Button
      label={label}
      actionType="button"
      onAction={() => handleLogout()}
      className={className}
    />
  );
};

export default LogoutButton;
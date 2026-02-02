import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { CiUser } from "react-icons/ci";
import axios from "axios";

import Input from "../common/Input";
import "../../css/auth/Signup.css";

import { closeAuthModal, switchAuthMode } from "../../redux/slices/uiSlice";
import {
  clearError,
  setError,
  setLoading,
  setUser,
} from "../../redux/slices/authSlice";

const Signup = () => {
  const dispatch = useDispatch();
  const { isLoading, error } = useSelector((state) => state.auth);

  const [fullname, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [previewImage, setPreviewImage] = useState("");
  const [base64Image, setBase64Image] = useState("");

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      setPreviewImage(reader.result);
      setBase64Image(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    dispatch(clearError());

    if (!fullname || !email || !password) {
      return dispatch(setError("All fields are required"));
    }

    dispatch(setLoading(true));

    try {
      const res = await axios.post(
        `${import.meta.env.VITE_BASE_URL}/api/auth/signup`,
        {
          name: fullname,
          email,
          password,
          avatar: base64Image || undefined,
        },
      );

      dispatch(setUser(res.data));
      localStorage.setItem("token", res.data.token);
      dispatch(closeAuthModal());
    } catch (err) {
      dispatch(setError(err?.response?.data?.message || "Signup failed"));
    }
  };

  return (
    <div className="signup-wrapper">
      <h3 className="signup-title">Create an account</h3>
      <p className="signup-subtitle">Join our community today!</p>

      <form className="signup-form" onSubmit={handleSubmit}>
        <div className="profile-image-container">
          {previewImage ? (
            <img src={previewImage} alt="avatar" className="profile-image" />
          ) : (
            <div className="profile-placeholder">
              <CiUser size={40} />
            </div>
          )}

          <label className="image-upload-icon">
            <input
              type="file"
              accept="image/*"
              hidden
              onChange={handleImageChange}
            />
          </label>
        </div>

        <Input
          label="Name"
          placeholder="Enter your name"
          type="text"
          value={fullname}
          onChange={(e) => setFullName(e.target.value)}
        />

        <Input
          label="Email"
          placeholder="Enter your email address"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />

        <Input
          label="Password"
          placeholder="Enter your password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />

        <span
          className="forgot-link"
          onClick={() => {
            dispatch(clearError());
            dispatch(switchAuthMode("login"));
          }}
        >
          Do you already have an account?
        </span>

        {error && <div className="signup-error">{error}</div>}

        <div className="signup-actions">
          <button
            className="signup-btn-submit"
            disabled={isLoading}
            type="submit"
          >
            <span>{isLoading ? "Signing Up..." : "Sign Up"}</span>
          </button>
        </div>
      </form>
    </div>
  );
};

export default Signup;

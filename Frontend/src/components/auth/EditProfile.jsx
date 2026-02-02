import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { CiUser } from "react-icons/ci";
import axios from "axios";
import {
  setError,
  clearError,
  setLoading,
  setUser,
} from "../../redux/slices/authSlice";
import "../../css/auth/EditProfile.css";
import Input from "../common/Input";

const EditProfile = ({ onClose }) => {
  const dispatch = useDispatch();
  const { user, token, isLoading, error } = useSelector((state) => state.auth);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");

  // password fields
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [showPasswordFields, setShowPasswordFields] = useState(false);

  // avatar
  const [previewImage, setPreviewImage] = useState("");
  const [base64Image, setBase64Image] = useState("");

  // preload user data
  useEffect(() => {
    if (user) {
      setName(user.username || "");
      setEmail(user.email || "");
      setPreviewImage(user.avatar || "");
    }
  }, [user]);

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.readAsDataURL(file);

    reader.onloadend = () => {
      setPreviewImage(reader.result);
      setBase64Image(reader.result);
    };
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    dispatch(clearError());

    const payload = {};

    if (name && name !== user?.username) payload.username = name;
    if (email && email !== user?.email) payload.email = email;
    if (base64Image) payload.avatar = base64Image;

    if (showPasswordFields) {
      if (!currentPassword || !newPassword) {
        dispatch(setError("Both password fields are required"));
        return;
      }
      payload.currentPassword = currentPassword;
      payload.newPassword = newPassword;
    }

    if (Object.keys(payload).length === 0) {
      dispatch(setError("Please update at least one field"));
      return;
    }

    try {
      dispatch(setLoading(true));

      const authToken = token || localStorage.getItem("token");

      const res = await axios.patch(
        `${import.meta.env.VITE_BASE_URL}/api/auth/profile`,
        payload,
        {
          headers: {
            Authorization: `Bearer ${authToken}`,
          },
        },
      );

      dispatch(
        setUser({
          user: res.data.user,
          token: authToken,
        }),
      );

      onClose?.();
    } catch (err) {
      dispatch(
        setError(
          err?.response?.data?.message ||
            "Profile update failed. Please try again.",
        ),
      );
    } finally {
      dispatch(setLoading(false));
    }
  };

  return (
    <div className="editprofile-wrapper">
      <h3 className="editprofile-title">Edit Profile</h3>
      <p className="editprofile-subtitle">Update your account details</p>

      <form className="editprofile-form" onSubmit={handleSubmit}>
        {!showPasswordFields && (
          <div className="profile-image-container">
            {previewImage ? (
              <img src={previewImage} alt="profile" className="profile-image" />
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
        )}

        <Input
          type={"text"}
          label={"Username"}
          placeholder="Update your Name.."
          value={name}
          onChange={(e) => setName(e.target.value)}
        />

        <Input
          type={"text"}
          label={"Email"}
          placeholder="Update your email.."
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />

        {showPasswordFields && (
          <>
            <Input
              type={"password"}
              label="Current Password"
              placeholder="Enter Current password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
            />

            <Input
              type={"password"}
              label="New Password"
              placeholder="Enter New password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
            />
          </>
        )}
        {error && <div className="editprofile-error">{error}</div>}

        <button
          type="button"
          className="editprofile-password-toggle"
          onClick={() => setShowPasswordFields(!showPasswordFields)}
        >
          {showPasswordFields ? "Cancel Password Change" : "Change Password"}
        </button>

        <div className="editprofile-actions">
          <button
            type="button"
            className="editprofile-btn-cancel"
            onClick={onClose}
            disabled={isLoading}
          >
            Cancel
          </button>
          <button type="submit" className="editprofile-btn-submit">
            {isLoading ? "Saving..." : "Save Changes"}
          </button>
        </div>
      </form>
    </div>
  );
};

export default EditProfile;

import React from "react";
import { useDispatch, useSelector } from "react-redux";
import { AiOutlineHome, AiOutlineSearch, AiOutlineHeart } from "react-icons/ai";
import { IoIosSettings } from "react-icons/io";
import { CiUser } from "react-icons/ci";
import logo from "../../assets/wsa-logo.jpg";
import { openAuthModal } from "../../redux/slices/uiSlice";
import "../../css/sidemenu/SideMenu.css";

const SideMenu = ({ setView, view, onOpenEditProfile }) => {
  const dispatch = useDispatch();
  const { user, isAuthenticated } = useSelector((state) => state.auth);

  const handleProtectedClick = (targetView) => {
    if (!isAuthenticated) {
      dispatch(openAuthModal("login"));
      return;
    }
    setView(targetView);
  };

  const getNavBtnClass = (item) =>
    `sidemenu-nav-btn ${view === item ? "active" : ""}`;

  return (
    <aside className="sidemenu-root">
      <div className="sidemenu-header">
        <img src={logo} alt="Synthesia Logo" className="sidemenu-logo-img" />
        <h2 className="sidemenu-logo-title">Synthesia</h2>
      </div>

      <nav className="sidemenu-nav" aria-label="Main navigation">
        <ul className="sidemenu-nav-list">
          <li>
            <button
              className={getNavBtnClass("home")}
              onClick={() => setView("home")}
            >
              <AiOutlineHome size={18} />
              <span>Home</span>
            </button>
          </li>

          <li>
            <button
              className={getNavBtnClass("search")}
              onClick={() => handleProtectedClick("search")}
            >
              <AiOutlineSearch size={18} />
              <span>Search</span>
            </button>
          </li>

          <li>
            <button
              className={getNavBtnClass("favourite")}
              onClick={() => handleProtectedClick("favourite")}
            >
              <AiOutlineHeart size={18} />
              <span>Favourites</span>
            </button>
          </li>
        </ul>
      </nav>

      <div className="flex-1"></div>

      <div className="sidemenu-profile-row">
        <div className="profile-placeholder">
          <CiUser size={30} />
        </div>

        <div className="sidemenu-username-wrapper">
          <div className="sidemenu-username">{user?.username || "Guest"}</div>
        </div>

        <div className="settings-container">
          <button
            type="button"
            className="sidemenu-settings-btn"
            onClick={onOpenEditProfile}
          >
            <IoIosSettings size={20} />
          </button>
        </div>
      </div>
    </aside>
  );
};

export default SideMenu;

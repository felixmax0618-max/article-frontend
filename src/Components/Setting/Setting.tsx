import React, { useEffect, useState, useCallback } from 'react';
import './Setting.css';
import Topbar from '../Topbar/TopBar';
import Notification from '../Notification/Notification';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { jwtDecode } from 'jwt-decode';

export default function SettingsPage() {
  const [imageUrl, setImageUrl] = useState('');
  const [username, setUsername] = useState('Felix Max');
  const [bio, setBio] = useState('');
  const [email, setEmail] = useState('nightowl0487@gmail.com');
  const [password, setPassword] = useState('');
  const [isUpdating, setIsUpdating] = useState(false);

  const [toast, setToast] = useState({
    open: false,
    type: 'info',
    title: '',
    message: '',
  });

  const navigate = useNavigate();

  const showToast = useCallback((type, title, message = '') => {
    setToast({ open: true, type, title, message });
  }, []);

  const closeToast = useCallback(() => {
    setToast((prev) => ({ ...prev, open: false }));
  }, []);

  useEffect(() => {
    const token = localStorage.getItem('TOKEN_INFORMATION');
    console.log('TOKEN_INFORMATION====>>>>', token);

    if (!token) return;

    try {
      const temp = jwtDecode(token);
      if (temp.email) setEmail(temp.email);
      if (temp.username) setUsername(temp.username);

      axios
        .get(`http://192.168.0.112:3000/profiles/${temp.username}`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        })
        .then((res) => {
          console.log('res123123123123===>>>>>>', res);
          setBio(res.data.profile.bio);
          setImageUrl(res.data.profile.image);
        })
        .catch(() => {
          // 페이지 진입 시 자동 조회 실패는 토스트를 띄우지 않음
        });
    } catch (err) {
      console.warn('Token decode error:', err);
    }
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();
    setIsUpdating(true);

    setTimeout(() => {
      const token = localStorage.getItem('TOKEN_INFORMATION');

      axios
        .put(
          'http://192.168.0.112:3000/user',
          {
            user: {
              email,
              username,
              bio,
              image: imageUrl,
              password,
            },
          },
          {
            headers: {
              'Content-Type': 'application/json',
              ...(token ? { Authorization: `Bearer ${token}` } : {}),
            },
            withCredentials: true,
          }
        )
        .then((res) => {
          if (res.status === 200 || res.status === 201) {
            if (res.data?.token) {
              localStorage.setItem('TOKEN_INFORMATION', res.data.token);
            }
            showToast(
              'success',
              'Settings Updated',
              'Your account settings have been saved.'
            );
          } else {
            showToast(
              'warning',
              'Unexpected Response',
              `Server responded with status ${res.status}.`
            );
          }
        })
        .catch((err) => {
          showToast(
            'error',
            'Update Failed',
            err.response?.data?.message ||
            err.message ||
            'Failed to update settings.'
          );
        })
        .finally(() => {
          setPassword('');
          setIsUpdating(false);
        });
    }, 500);
  };

  const handleLogout = () => {
    if (window.confirm('Are you sure you want to log out?')) {
      localStorage.setItem('TOKEN_INFORMATION', '');
      navigate('/Home');
    }
  };

  return (
    <div className="settings-page">
      <Topbar />

      <main className="settings-container">
        <header className="settings-header">
          <div>
            <h1 className="settings-title">Your Settings</h1>
          </div>
        </header>

        <form className="settings-card" onSubmit={handleSubmit}>
          <div className="settings-body">
            <div className="form-group">
              <label className="form-label">Profile Picture</label>
              <div className="avatar-row">
                <input
                  type="url"
                  className="settings-input"
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  placeholder="URL of profile picture"
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Username</label>
              <input
                type="text"
                className="settings-input"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Your Name"
              />
            </div>

            <div className="form-group">
              <label className="form-label">Short Bio</label>
              <textarea
                className="settings-textarea"
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="Short bio about you"
              />
            </div>

            <div className="form-group">
              <label className="form-label">Email</label>
              <input
                type="email"
                className="settings-input"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email"
              />
            </div>

            <div className="form-group">
              <label className="form-label">New Password</label>
              <input
                type="password"
                className="settings-input"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="New Password"
              />
            </div>
          </div>

          <div className="settings-footer">
            <button
              type="button"
              className="btn-logout"
              onClick={handleLogout}
            >
              Or click here to logout.
            </button>

            <button
              type="submit"
              className="btn-update"
              disabled={isUpdating}
            >
              {isUpdating ? 'Updating...' : 'Update Settings'}
            </button>
          </div>
        </form>
      </main>

      <Notification
        open={toast.open}
        type={toast.type}
        title={toast.title}
        message={toast.message}
        duration={3200}
        onClose={closeToast}
      />
    </div>
  );
}
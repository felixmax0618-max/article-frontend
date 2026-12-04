// import React, { useState, useEffect, useMemo } from 'react';
// import axios from 'axios';
// import './Admin.css';

// // 요청을 보낼 서버 기본 주소
// const API_BASE_URL = 'http://192.168.0.112:3000';

// export default function AdminPage() {
//   const [activeMenu, setActiveMenu] = useState('articles'); // 'articles' | 'users'
//   const [articles, setArticles] = useState([]);
//   const [users, setUsers] = useState([]);
//   const [stats, setStats] = useState({
//     totalArticles: 0,
//     totalUsers: 0,
//     totalFavorites: 0,
//     hiddenCount: 0,
//   });

//   const [statusFilter, setStatusFilter] = useState('all');
//   const [searchQuery, setSearchQuery] = useState('');
//   const [selectedIds, setSelectedIds] = useState([]);
//   const [selectedItem, setSelectedItem] = useState(null);

//   const [isLoading, setIsLoading] = useState(false);
//   const [serverStatus, setServerStatus] = useState('connecting'); // 'connected' | 'offline' | 'connecting'

//   // [통신 명령 헬퍼] HTTP 메서드(get, post, patch, delete)와 토큰 헤더를 공통 처리
//   const requestToServer = (method, path, options = {}) => {
//     const token = localStorage.getItem('TOKEN_INFORMATION');
//     const headers = {
//       'Content-Type': 'application/json',
//       ...(token ? { Authorization: `Bearer ${token}` } : {}),
//     };

//     if (method === 'get' || method === 'delete') {
//       return axios[method](`${API_BASE_URL}${path}`, {
//         timeout: 8000,
//         headers,
//         params: options.params,
//         withCredentials: true,
//       });
//     }

//     return axios[method](`${API_BASE_URL}${path}`, options.data || {}, {
//       timeout: 8000,
//       headers,
//       withCredentials: true,
//     });
//   };

//   // [통신 명령 1: 대시보드 조회] GET /admin/stats, /admin/articles, /admin/users 로 서버 데이터 조회
//   const loadDashboard = async (
//     nextFilter = statusFilter,
//     nextQuery = searchQuery
//   ) => {
//     setIsLoading(true);
//     try {
//       const queryParams = {
//         ...(nextFilter === 'all' ? {} : { status: nextFilter }),
//         ...(nextQuery.trim() ? { search: nextQuery.trim() } : {}),
//       };

//       const [statsRes, articlesRes, usersRes] = await Promise.all([
//         requestToServer('get', '/admin/stats'),
//         requestToServer('get', '/admin/articles', { params: queryParams }),
//         requestToServer('get', '/admin/users', { params: queryParams }),
//       ]);

//       const statsData = statsRes.data?.stats || statsRes.data || {};
//       const nextArticles = Array.isArray(articlesRes.data?.articles)
//         ? articlesRes.data.articles
//         : Array.isArray(articlesRes.data)
//         ? articlesRes.data
//         : [];
//       const nextUsers = Array.isArray(usersRes.data?.users)
//         ? usersRes.data.users
//         : Array.isArray(usersRes.data)
//         ? usersRes.data
//         : [];

//       setArticles(nextArticles);
//       setUsers(nextUsers);
//       setStats({
//         totalArticles: statsData.totalArticles ?? nextArticles.length,
//         totalUsers: statsData.totalUsers ?? nextUsers.length,
//         totalFavorites: statsData.totalFavorites ?? 0,
//         hiddenCount: statsData.hiddenCount ?? 0,
//       });
//       setServerStatus('connected');
//     } catch (error) {
//       console.warn('Server connection failed:', error.message);
//       setServerStatus('offline');
//     } finally {
//       setIsLoading(false);
//     }
//   };

//   // [통신 명령 실행 시점] 컴포넌트 최초 마운트 시 통계 및 목록 GET 요청
//   useEffect(() => {
//     loadDashboard('all', '');
//   }, []);

//   // [통신 명령 실행 시점] 상태 필터 또는 검색어 변경 시 목록 GET 재조회
//   useEffect(() => {
//     loadDashboard(statusFilter, searchQuery);
//   }, [statusFilter, searchQuery]);

//   const handleSwitchMenu = (menu) => {
//     setActiveMenu(menu);
//     setStatusFilter('all');
//     setSearchQuery('');
//     setSelectedIds([]);
//     setSelectedItem(null);
//   };

//   const filteredArticles = useMemo(() => {
//     return articles.filter((item) => {
//       const matchesStatus = statusFilter === 'all' || item.status === statusFilter;
//       const q = searchQuery.toLowerCase();
//       const tagList = Array.isArray(item.tagList) ? item.tagList : [];
//       const matchesQuery =
//         (item.title || '').toLowerCase().includes(q) ||
//         (item.author || '').toLowerCase().includes(q) ||
//         tagList.some((t) => t.toLowerCase().includes(q));
//       return matchesStatus && matchesQuery;
//     });
//   }, [articles, statusFilter, searchQuery]);

//   const filteredUsers = useMemo(() => {
//     return users.filter((user) => {
//       const matchesStatus = statusFilter === 'all' || user.status === statusFilter;
//       const q = searchQuery.toLowerCase();
//       const matchesQuery =
//         (user.username || '').toLowerCase().includes(q) ||
//         (user.email || '').toLowerCase().includes(q);
//       return matchesStatus && matchesQuery;
//     });
//   }, [users, statusFilter, searchQuery]);

//   const currentList = activeMenu === 'articles' ? filteredArticles : filteredUsers;

//   const toggleSelectAll = (e) => {
//     if (e.target.checked) {
//       setSelectedIds(currentList.map((item) => item.id));
//     } else {
//       setSelectedIds([]);
//     }
//   };

//   const toggleSelectOne = (id) => {
//     setSelectedIds((prev) =>
//       prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
//     );
//   };

//   // [통신 명령 2: 일괄 삭제/차단] 게시글은 DELETE /admin/articles/{id}, 회원은 PATCH /admin/users/{id}/block 처리
//   const handleBulkDelete = async () => {
//     if (!window.confirm(`Are you sure you want to delete ${selectedIds.length} selected item(s)?`)) {
//       return;
//     }

//     setIsLoading(true);
//     try {
//       if (activeMenu === 'articles') {
//         await Promise.all(
//           selectedIds.map((id) => requestToServer('delete', `/admin/articles/${id}`))
//         );
//       } else {
//         await Promise.all(
//           selectedIds.map((id) => requestToServer('patch', `/admin/users/${id}/block`))
//         );
//       }
//       setSelectedIds([]);
//       await loadDashboard(statusFilter, searchQuery);
//     } catch (error) {
//       alert(`Bulk delete failed: ${error.response?.data?.message || error.message}`);
//     } finally {
//       setIsLoading(false);
//     }
//   };

//   // [통신 명령 3: 기사 숨김 / 게시] PATCH /admin/articles/{id}/hide 또는 /admin/articles/{id}/publish 요청
//   const toggleArticleStatus = async (id) => {
//     const target = articles.find((a) => a.id === id);
//     if (!target) return;
//     const isCurrentlyPublished = target.status === 'published';
//     const nextStatus = isCurrentlyPublished ? 'hidden' : 'published';
//     const endpoint = isCurrentlyPublished
//       ? `/admin/articles/${id}/hide`
//       : `/admin/articles/${id}/publish`;

//     setIsLoading(true);
//     try {
//       await requestToServer('patch', endpoint);
//       await loadDashboard(statusFilter, searchQuery);
//       if (selectedItem?.id === id) {
//         setSelectedItem((prev) => ({ ...prev, status: nextStatus }));
//       }
//     } catch (error) {
//       alert(`Status update failed: ${error.response?.data?.message || error.message}`);
//     } finally {
//       setIsLoading(false);
//     }
//   };

//   // [통신 명령 4: 유저 차단 / 차단 해제] PATCH /admin/users/{id}/block 또는 /admin/users/{id}/unblock 요청
//   const toggleUserStatus = async (id) => {
//     const target = users.find((u) => u.id === id);
//     if (!target) return;
//     const isCurrentlyActive = target.status === 'active';
//     const nextStatus = isCurrentlyActive ? 'suspended' : 'active';
//     const endpoint = isCurrentlyActive
//       ? `/admin/users/${id}/block`
//       : `/admin/users/${id}/unblock`;

//     setIsLoading(true);
//     try {
//       await requestToServer('patch', endpoint);
//       await loadDashboard(statusFilter, searchQuery);
//       if (selectedItem?.id === id) {
//         setSelectedItem((prev) => ({ ...prev, status: nextStatus }));
//       }
//     } catch (error) {
//       alert(`User status update failed: ${error.response?.data?.message || error.message}`);
//     } finally {
//       setIsLoading(false);
//     }
//   };

//   // [통신 명령 5: 단건 삭제/차단] 게시글은 DELETE /admin/articles/{id}, 회원은 PATCH /admin/users/{id}/block 요청
//   const handleDeleteOne = async (id) => {
//     if (!window.confirm('Are you sure you want to delete this item?')) return;

//     setIsLoading(true);
//     try {
//       if (activeMenu === 'articles') {
//         await requestToServer('delete', `/admin/articles/${id}`);
//       } else {
//         await requestToServer('patch', `/admin/users/${id}/block`);
//       }
//       setSelectedIds((prev) => prev.filter((item) => item !== id));
//       if (selectedItem?.id === id) setSelectedItem(null);
//       await loadDashboard(statusFilter, searchQuery);
//     } catch (error) {
//       alert(`Delete request failed: ${error.response?.data?.message || error.message}`);
//     } finally {
//       setIsLoading(false);
//     }
//   };

//   return (
//     <div className="admin-layout">
//       {/* Left Sidebar */}
//       <aside className="admin-sidebar">
//         <div>
//           <div className="sidebar-brand-wrap">
//             <a href="#home" className="sidebar-brand">
//               Conduit
//             </a>
//             <span className="admin-badge">ADMIN</span>
//           </div>

//           <nav className="sidebar-nav">
//             <div className="sidebar-section-label">Management</div>
//             <button
//               type="button"
//               className={`sidebar-item ${activeMenu === 'articles' ? 'active' : ''}`}
//               onClick={() => handleSwitchMenu('articles')}
//             >
//               <span className="sidebar-item-left">
//                 <span>📄</span>
//                 <span>Articles</span>
//               </span>
//               <span className="sidebar-pill">{stats.totalArticles}</span>
//             </button>

//             <button
//               type="button"
//               className={`sidebar-item ${activeMenu === 'users' ? 'active' : ''}`}
//               onClick={() => handleSwitchMenu('users')}
//             >
//               <span className="sidebar-item-left">
//                 <span>👥</span>
//                 <span>Users</span>
//               </span>
//               <span className="sidebar-pill">{stats.totalUsers}</span>
//             </button>

//             <div className="sidebar-section-label">Shortcuts</div>
//             <a href="#home" className="sidebar-item">
//               <span className="sidebar-item-left">
//                 <span>🌐</span>
//                 <span>Back to Home</span>
//               </span>
//             </a>
//             <a href="#editor" className="sidebar-item">
//               <span className="sidebar-item-left">
//                 <span>✎</span>
//                 <span>New Article</span>
//               </span>
//             </a>
//           </nav>
//         </div>

//         <div className="sidebar-footer">
//           <div className="admin-profile-box">
//             <div className="admin-avatar">F</div>
//             <div className="admin-profile-info">
//               <span className="admin-profile-name">felix</span>
//               <span className="admin-profile-role">
//                 {serverStatus === 'connected'
//                   ? '● 192.0.0.1:3000 Connected'
//                   : '○ 192.0.0.1:3000 Disconnected'}
//               </span>
//             </div>
//           </div>
//         </div>
//       </aside>

//       {/* Main Content */}
//       <main className="admin-main">
//         <header className="admin-topbar">
//           <div>
//             <h1 className="admin-page-title">
//               {activeMenu === 'articles' ? 'Articles Dashboard' : 'Users Dashboard'}
//             </h1>
//             <p className="admin-page-subtitle">
//               {activeMenu === 'articles'
//                 ? 'Control article visibility and monitor platform metrics.'
//                 : 'Manage user roles and account statuses.'}
//             </p>
//           </div>

//           <div className="topbar-actions">
//             {/* 새로고침 클릭 시 GET /admin/stats, /admin/articles, /admin/users 재호출 */}
//             <button
//               type="button"
//               className="btn-outline"
//               onClick={() => loadDashboard(statusFilter, searchQuery)}
//               disabled={isLoading}
//             >
//               {isLoading ? 'Syncing...' : '↻ Refresh'}
//             </button>
//             <a href="#editor" className="btn-primary" style={{ textDecoration: 'none' }}>
//               + New Article
//             </a>
//           </div>
//         </header>

//         {/* KPI Summary Cards (Server /admin/stats) */}
//         <section className="kpi-grid">
//           <div className="kpi-card">
//             <div className="kpi-top">
//               <span className="kpi-label">Total Articles</span>
//               <span className="kpi-icon">📄</span>
//             </div>
//             <div className="kpi-value">{stats.totalArticles}</div>
//             <div className="kpi-trend up">
//               ▲ +12.5% <span className="kpi-trend-desc">vs last week</span>
//             </div>
//           </div>

//           <div className="kpi-card">
//             <div className="kpi-top">
//               <span className="kpi-label">Total Users</span>
//               <span className="kpi-icon">👥</span>
//             </div>
//             <div className="kpi-value">{stats.totalUsers}</div>
//             <div className="kpi-trend up">
//               ▲ +4 <span className="kpi-trend-desc">new this month</span>
//             </div>
//           </div>

//           <div className="kpi-card">
//             <div className="kpi-top">
//               <span className="kpi-label">Total Favorites</span>
//               <span className="kpi-icon">♥</span>
//             </div>
//             <div className="kpi-value">{stats.totalFavorites}</div>
//             <div className="kpi-trend up">
//               ▲ +28.4% <span className="kpi-trend-desc">engagement rate</span>
//             </div>
//           </div>

//           <div className="kpi-card">
//             <div className="kpi-top">
//               <span className="kpi-label">Hidden / Review</span>
//               <span className="kpi-icon">⚠</span>
//             </div>
//             <div className="kpi-value">{stats.hiddenCount}</div>
//             <div className="kpi-trend warn">
//               ● Pending <span className="kpi-trend-desc">needs review</span>
//             </div>
//           </div>
//         </section>

//         {/* Data Table Panel */}
//         <section className="panel-card">
//           <div className="panel-toolbar">
//             <div className="filter-tabs">
//               {activeMenu === 'articles' ? (
//                 <>
//                   <button
//                     type="button"
//                     className={`filter-tab ${statusFilter === 'all' ? 'active' : ''}`}
//                     onClick={() => setStatusFilter('all')}
//                   >
//                     All ({stats.totalArticles})
//                   </button>
//                   <button
//                     type="button"
//                     className={`filter-tab ${statusFilter === 'published' ? 'active' : ''}`}
//                     onClick={() => setStatusFilter('published')}
//                   >
//                     Published
//                   </button>
//                   <button
//                     type="button"
//                     className={`filter-tab ${statusFilter === 'hidden' ? 'active' : ''}`}
//                     onClick={() => setStatusFilter('hidden')}
//                   >
//                     Hidden
//                   </button>
//                 </>
//               ) : (
//                 <>
//                   <button
//                     type="button"
//                     className={`filter-tab ${statusFilter === 'all' ? 'active' : ''}`}
//                     onClick={() => setStatusFilter('all')}
//                   >
//                     All ({stats.totalUsers})
//                   </button>
//                   <button
//                     type="button"
//                     className={`filter-tab ${statusFilter === 'active' ? 'active' : ''}`}
//                     onClick={() => setStatusFilter('active')}
//                   >
//                     Active
//                   </button>
//                   <button
//                     type="button"
//                     className={`filter-tab ${statusFilter === 'suspended' ? 'active' : ''}`}
//                     onClick={() => setStatusFilter('suspended')}
//                   >
//                     Suspended
//                   </button>
//                 </>
//               )}
//             </div>

//             <div className="search-controls">
//               <div className="search-input-wrap">
//                 <span className="search-icon">🔍</span>
//                 <input
//                   type="text"
//                   className="admin-search-input"
//                   value={searchQuery}
//                   onChange={(e) => setSearchQuery(e.target.value)}
//                   placeholder={
//                     activeMenu === 'articles'
//                       ? 'Search title, author, tag...'
//                       : 'Search username or email...'
//                   }
//                 />
//               </div>
//             </div>
//           </div>

//           {selectedIds.length > 0 && (
//             <div className="bulk-bar">
//               <span>{selectedIds.length} item(s) selected.</span>
//               <button
//                 type="button"
//                 className="btn-danger-sm"
//                 onClick={handleBulkDelete}
//                 disabled={isLoading}
//               >
//                 Delete Selected
//               </button>
//             </div>
//           )}

//           <div className="table-responsive">
//             {activeMenu === 'articles' ? (
//               <table className="admin-table">
//                 <thead>
//                   <tr>
//                     <th style={{ width: 42 }}>
//                       <input
//                         type="checkbox"
//                         className="custom-checkbox"
//                         checked={
//                           currentList.length > 0 &&
//                           selectedIds.length === currentList.length
//                         }
//                         onChange={toggleSelectAll}
//                       />
//                     </th>
//                     <th>Article</th>
//                     <th>Author</th>
//                     <th>Tags</th>
//                     <th>Engagement</th>
//                     <th>Status</th>
//                     <th>Created</th>
//                     <th>Actions</th>
//                   </tr>
//                 </thead>
//                 <tbody>
//                   {filteredArticles.length === 0 ? (
//                     <tr>
//                       <td colSpan={8} className="empty-state">
//                         No articles found from the server.
//                       </td>
//                     </tr>
//                   ) : (
//                     filteredArticles.map((article) => (
//                       <tr key={article.id}>
//                         <td>
//                           <input
//                             type="checkbox"
//                             className="custom-checkbox"
//                             checked={selectedIds.includes(article.id)}
//                             onChange={() => toggleSelectOne(article.id)}
//                           />
//                         </td>
//                         <td>
//                           <div className="cell-title-group">
//                             <span
//                               className="cell-main-title"
//                               onClick={() => setSelectedItem(article)}
//                             >
//                               {article.title}
//                             </span>
//                             <span className="cell-sub-text">/{article.slug}</span>
//                           </div>
//                         </td>
//                         <td>@{article.author}</td>
//                         <td>
//                           <div className="tag-mini-list">
//                             {(article.tagList || []).map((t) => (
//                               <span key={t} className="tag-mini">
//                                 #{t}
//                               </span>
//                             ))}
//                           </div>
//                         </td>
//                         <td>
//                           <span className="cell-sub-text">
//                             ♥ {article.favoritesCount ?? 0} · 💬 {article.commentsCount ?? 0}
//                           </span>
//                         </td>
//                         <td>
//                           <span className={`status-pill ${article.status}`}>
//                             <span className="status-dot-sm" />
//                             {article.status === 'published' ? 'Published' : 'Hidden'}
//                           </span>
//                         </td>
//                         <td className="cell-sub-text">{article.createdAt}</td>
//                         <td>
//                           <div className="row-actions">
//                             <button
//                               type="button"
//                               className="btn-icon-action"
//                               disabled={isLoading}
//                               onClick={() => toggleArticleStatus(article.id)}
//                             >
//                               {article.status === 'published' ? 'Hide' : 'Publish'}
//                             </button>
//                             <button
//                               type="button"
//                               className="btn-icon-action delete"
//                               disabled={isLoading}
//                               onClick={() => handleDeleteOne(article.id)}
//                             >
//                               Delete
//                             </button>
//                           </div>
//                         </td>
//                       </tr>
//                     ))
//                   )}
//                 </tbody>
//               </table>
//             ) : (
//               <table className="admin-table">
//                 <thead>
//                   <tr>
//                     <th style={{ width: 42 }}>
//                       <input
//                         type="checkbox"
//                         className="custom-checkbox"
//                         checked={
//                           currentList.length > 0 &&
//                           selectedIds.length === currentList.length
//                         }
//                         onChange={toggleSelectAll}
//                       />
//                     </th>
//                     <th>User</th>
//                     <th>Role</th>
//                     <th>Articles</th>
//                     <th>Status</th>
//                     <th>Joined</th>
//                     <th>Actions</th>
//                   </tr>
//                 </thead>
//                 <tbody>
//                   {filteredUsers.length === 0 ? (
//                     <tr>
//                       <td colSpan={7} className="empty-state">
//                         No users found from the server.
//                       </td>
//                     </tr>
//                   ) : (
//                     filteredUsers.map((user) => (
//                       <tr key={user.id}>
//                         <td>
//                           <input
//                             type="checkbox"
//                             className="custom-checkbox"
//                             checked={selectedIds.includes(user.id)}
//                             onChange={() => toggleSelectOne(user.id)}
//                           />
//                         </td>
//                         <td>
//                           <div className="cell-title-group">
//                             <span
//                               className="cell-main-title"
//                               onClick={() => setSelectedItem(user)}
//                             >
//                               {user.username}
//                             </span>
//                             <span className="cell-sub-text">{user.email}</span>
//                           </div>
//                         </td>
//                         <td>
//                           <span className="tag-mini">{user.role}</span>
//                         </td>
//                         <td>{user.articlesCount ?? 0}</td>
//                         <td>
//                           <span className={`status-pill ${user.status}`}>
//                             <span className="status-dot-sm" />
//                             {user.status === 'active' ? 'Active' : 'Suspended'}
//                           </span>
//                         </td>
//                         <td className="cell-sub-text">{user.joinedAt}</td>
//                         <td>
//                           <div className="row-actions">
//                             <button
//                               type="button"
//                               className="btn-icon-action"
//                               disabled={isLoading}
//                               onClick={() => toggleUserStatus(user.id)}
//                             >
//                               {user.status === 'active' ? 'Suspend' : 'Activate'}
//                             </button>
//                             <button
//                               type="button"
//                               className="btn-icon-action delete"
//                               disabled={isLoading}
//                               onClick={() => handleDeleteOne(user.id)}
//                             >
//                               Delete
//                             </button>
//                           </div>
//                         </td>
//                       </tr>
//                     ))
//                   )}
//                 </tbody>
//               </table>
//             )}
//           </div>
//         </section>
//       </main>

//       {/* Right Slide Detail Drawer */}
//       {selectedItem && (
//         <div className="drawer-backdrop" onClick={() => setSelectedItem(null)}>
//           <aside className="drawer-panel" onClick={(e) => e.stopPropagation()}>
//             <div>
//               <div className="drawer-header">
//                 <h2 className="drawer-title">
//                   {activeMenu === 'articles' ? selectedItem.title : `@${selectedItem.username}`}
//                 </h2>
//                 <button
//                   type="button"
//                   className="btn-close-drawer"
//                   onClick={() => setSelectedItem(null)}
//                 >
//                   ×
//                 </button>
//               </div>

//               <div className="drawer-body">
//                 {activeMenu === 'articles' ? (
//                   <>
//                     <div className="detail-block">
//                       <div className="detail-label">Author & Created Date</div>
//                       <div className="detail-value">
//                         @{selectedItem.author} · {selectedItem.createdAt}
//                       </div>
//                     </div>
//                     <div className="detail-block">
//                       <div className="detail-label">Description</div>
//                       <div className="detail-value">{selectedItem.description}</div>
//                     </div>
//                     <div className="detail-block">
//                       <div className="detail-label">Tags</div>
//                       <div className="tag-mini-list" style={{ marginTop: 4 }}>
//                         {(selectedItem.tagList || []).map((t) => (
//                           <span key={t} className="tag-mini">
//                             #{t}
//                           </span>
//                         ))}
//                       </div>
//                     </div>
//                   </>
//                 ) : (
//                   <>
//                     <div className="detail-block">
//                       <div className="detail-label">Email & Role</div>
//                       <div className="detail-value">
//                         {selectedItem.email} ({selectedItem.role})
//                       </div>
//                     </div>
//                     <div className="detail-block">
//                       <div className="detail-label">Bio</div>
//                       <div className="detail-value">{selectedItem.bio}</div>
//                     </div>
//                     <div className="detail-block">
//                       <div className="detail-label">Joined & Activity</div>
//                       <div className="detail-value">
//                         Joined {selectedItem.joinedAt} · {selectedItem.articlesCount ?? 0} articles
//                       </div>
//                     </div>
//                   </>
//                 )}
//               </div>
//             </div>

//             <div className="drawer-footer">
//               <button
//                 type="button"
//                 className="btn-outline"
//                 disabled={isLoading}
//                 onClick={() =>
//                   activeMenu === 'articles'
//                     ? toggleArticleStatus(selectedItem.id)
//                     : toggleUserStatus(selectedItem.id)
//                 }
//               >
//                 Toggle Status
//               </button>
//               <button
//                 type="button"
//                 className="btn-danger-sm"
//                 style={{ padding: '10px 16px' }}
//                 disabled={isLoading}
//                 onClick={() => handleDeleteOne(selectedItem.id)}
//               >
//                 Delete Permanently
//               </button>
//             </div>
//           </aside>
//         </div>
//       )}
//     </div>
//   );
// }



import React, { useState, useEffect, useMemo, useCallback } from 'react';
import axios from 'axios';
import './Admin.css';
import { useNavigate } from 'react-router-dom';

// 요청을 보낼 서버 기본 주소
const API_BASE_URL = 'http://192.168.0.112:3000';

export default function AdminPage() {
  const navigate = useNavigate();
  const [activeMenu, setActiveMenu] = useState('articles'); // 'articles' | 'users'
  const [articles, setArticles] = useState([]);
  const [users, setUsers] = useState([]);
  const [stats, setStats] = useState({
    totalArticles: 0,
    totalUsers: 0,
    totalFavorites: 0,
    hiddenCount: 0,
  });

  const [statusFilter, setStatusFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedIds, setSelectedIds] = useState([]);
  const [selectedItem, setSelectedItem] = useState(null);

  const [isLoading, setIsLoading] = useState(false);
  const [serverStatus, setServerStatus] = useState('connecting'); // 'connected' | 'offline' | 'connecting'

  // [통신 명령 헬퍼] HTTP 메서드(get, post, patch, delete)와 토큰 헤더를 공통 처리
  const requestToServer = useCallback((method, path, options = {}) => {
    const token = localStorage.getItem('TOKEN_INFORMATION');
    const headers = {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    };

    if (method === 'get' || method === 'delete') {
      return axios[method](`${API_BASE_URL}${path}`, {
        timeout: 8000,
        headers,
        params: options.params,
        withCredentials: true,
      });
    }

    return axios[method](`${API_BASE_URL}${path}`, options.data || {}, {
      timeout: 8000,
      headers,
      withCredentials: true,
    });
  }, []);

  // [통신 명령 1: 대시보드 조회] GET /admin/stats, /admin/articles, /admin/users 로 서버 데이터 조회
  const loadDashboard = useCallback(
    async (nextFilter = statusFilter, nextQuery = searchQuery) => {
      setIsLoading(true);
      try {
        const queryParams = {
          ...(nextFilter === 'all' ? {} : { status: nextFilter }),
          ...(nextQuery.trim() ? { search: nextQuery.trim() } : {}),
        };

        // 개별 요청 실패가 전체 화면을 무너뜨리지 않도록 allSettled 사용
        const [statsResult, articlesResult, usersResult] = await Promise.allSettled([
          requestToServer('get', '/admin/stats'),
          requestToServer('get', '/admin/articles', { params: queryParams }),
          requestToServer('get', '/admin/users', { params: queryParams }),
        ]);

        let hasAnySuccess = false;
        let nextArticles = articles;
        let nextUsers = users;

        if (articlesResult.status === 'fulfilled') {
          hasAnySuccess = true;
          const resData = articlesResult.value.data;
          nextArticles = Array.isArray(resData?.articles)
            ? resData.articles
            : Array.isArray(resData)
              ? resData
              : [];
          setArticles(nextArticles);
        }

        if (usersResult.status === 'fulfilled') {
          hasAnySuccess = true;
          const resData = usersResult.value.data;
          nextUsers = Array.isArray(resData?.users)
            ? resData.users
            : Array.isArray(resData)
              ? resData
              : [];
          setUsers(nextUsers);
        }

        if (statsResult.status === 'fulfilled') {
          hasAnySuccess = true;
          const statsData = statsResult.value.data?.stats || statsResult.value.data || {};
          setStats((prev) => ({
            totalArticles: statsData.totalArticles ?? nextArticles.length,
            totalUsers: statsData.totalUsers ?? nextUsers.length,
            totalFavorites: statsData.totalFavorites ?? prev.totalFavorites,
            hiddenCount: statsData.hiddenCount ?? prev.hiddenCount,
          }));
        } else if (hasAnySuccess) {
          setStats((prev) => ({
            ...prev,
            totalArticles: nextArticles.length,
            totalUsers: nextUsers.length,
          }));
        }

        setServerStatus(hasAnySuccess ? 'connected' : 'offline');
      } catch (error) {
        console.warn('Server connection failed:', error.message);
        setServerStatus('offline');
      } finally {
        setIsLoading(false);
      }
    },
    [requestToServer, statusFilter, searchQuery, articles, users]
  );

  // [통신 명령 실행 시점] 마운트 및 필터/검색어 변경 시 한 번만 GET 요청 실행
  useEffect(() => {
    if (localStorage.getItem("ROLE") == "admin") {
      loadDashboard(statusFilter, searchQuery);
    }else{
      navigate("/Home")
    }

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [statusFilter, searchQuery]);

  const handleSwitchMenu = (menu) => {
    setActiveMenu(menu);
    setStatusFilter('all');
    setSearchQuery('');
    setSelectedIds([]);
    setSelectedItem(null);
  };

  const filteredArticles = useMemo(() => {
    return articles.filter((item) => {
      if (!item) return false;
      const matchesStatus = statusFilter === 'all' || item.status === statusFilter;
      const q = searchQuery.toLowerCase();
      const tagList = Array.isArray(item.tagList) ? item.tagList : [];
      const authorName =
        typeof item.author === 'string' ? item.author : item.author?.username || '';
      const matchesQuery =
        (item.title || '').toLowerCase().includes(q) ||
        authorName.toLowerCase().includes(q) ||
        tagList.some((t) => String(t).toLowerCase().includes(q));
      return matchesStatus && matchesQuery;
    });
  }, [articles, statusFilter, searchQuery]);

  const filteredUsers = useMemo(() => {
    return users.filter((user) => {
      if (!user) return false;
      const matchesStatus = statusFilter === 'all' || user.status === statusFilter;
      const q = searchQuery.toLowerCase();
      const matchesQuery =
        (user.username || '').toLowerCase().includes(q) ||
        (user.email || '').toLowerCase().includes(q);
      return matchesStatus && matchesQuery;
    });
  }, [users, statusFilter, searchQuery]);

  const currentList = activeMenu === 'articles' ? filteredArticles : filteredUsers;

  const toggleSelectAll = (e) => {
    if (e.target.checked) {
      setSelectedIds(currentList.map((item) => item.id));
    } else {
      setSelectedIds([]);
    }
  };

  const toggleSelectOne = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  // [통신 명령 2: 일괄 삭제/차단] 게시글은 DELETE /admin/articles/{id}, 회원은 PATCH /admin/users/{id}/block 처리
  const handleBulkDelete = async () => {
    if (!window.confirm(`Are you sure you want to delete ${selectedIds.length} selected item(s)?`)) {
      return;
    }

    setIsLoading(true);
    try {
      if (activeMenu === 'articles') {
        await Promise.all(
          selectedIds.map((id) => requestToServer('delete', `/admin/articles/${id}`))
        );
      } else {
        await Promise.all(
          selectedIds.map((id) => requestToServer('patch', `/admin/users/${id}/block`))
        );
      }
      setSelectedIds([]);
      await loadDashboard(statusFilter, searchQuery);
    } catch (error) {
      alert(`Bulk delete failed: ${error.response?.data?.message || error.message}`);
    } finally {
      setIsLoading(false);
    }
  };

  // [통신 명령 3: 기사 숨김 / 게시] PATCH /admin/articles/{id}/hide 또는 /admin/articles/{id}/publish 요청
  const toggleArticleStatus = async (id) => {
    const target = articles.find((a) => a.id === id);
    if (!target) return;
    const isCurrentlyPublished = target.status === 'published';
    const nextStatus = isCurrentlyPublished ? 'hidden' : 'published';
    const endpoint = isCurrentlyPublished
      ? `/admin/articles/${id}/hide`
      : `/admin/articles/${id}/publish`;

    setIsLoading(true);
    try {
      await requestToServer('patch', endpoint);
      await loadDashboard(statusFilter, searchQuery);
      if (selectedItem?.id === id) {
        setSelectedItem((prev) => ({ ...prev, status: nextStatus }));
      }
    } catch (error) {
      alert(`Status update failed: ${error.response?.data?.message || error.message}`);
    } finally {
      setIsLoading(false);
    }
  };

  // [통신 명령 4: 유저 차단 / 차단 해제] PATCH /admin/users/{id}/block 또는 /admin/users/{id}/unblock 요청
  const toggleUserStatus = async (id) => {
    const target = users.find((u) => u.id === id);
    if (!target) return;
    const isCurrentlyActive = target.status === 'active';
    const nextStatus = isCurrentlyActive ? 'suspended' : 'active';
    const endpoint = isCurrentlyActive
      ? `/admin/users/${id}/block`
      : `/admin/users/${id}/unblock`;

    setIsLoading(true);
    try {
      await requestToServer('patch', endpoint);
      await loadDashboard(statusFilter, searchQuery);
      if (selectedItem?.id === id) {
        setSelectedItem((prev) => ({ ...prev, status: nextStatus }));
      }
    } catch (error) {
      alert(`User status update failed: ${error.response?.data?.message || error.message}`);
    } finally {
      setIsLoading(false);
    }
  };

  // [통신 명령 5: 단건 삭제/차단] 게시글은 DELETE /admin/articles/{id}, 회원은 PATCH /admin/users/{id}/block 요청
  const handleDeleteOne = async (id) => {
    if (!window.confirm('Are you sure you want to delete this item?')) return;

    setIsLoading(true);
    try {
      if (activeMenu === 'articles') {
        await requestToServer('delete', `/admin/articles/${id}`);
      } else {
        await requestToServer('patch', `/admin/users/${id}/block`);
      }
      setSelectedIds((prev) => prev.filter((item) => item !== id));
      if (selectedItem?.id === id) setSelectedItem(null);
      await loadDashboard(statusFilter, searchQuery);
    } catch (error) {
      alert(`Delete request failed: ${error.response?.data?.message || error.message}`);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="admin-layout">
      {/* Left Sidebar */}
      <aside className="admin-sidebar">
        <div>
          <div className="sidebar-brand-wrap">
            <a href="#home" className="sidebar-brand">
              Conduit
            </a>
            <span className="admin-badge">ADMIN</span>
          </div>

          <nav className="sidebar-nav">
            <div className="sidebar-section-label">Management</div>
            <button
              type="button"
              className={`sidebar-item ${activeMenu === 'articles' ? 'active' : ''}`}
              onClick={() => handleSwitchMenu('articles')}
            >
              <span className="sidebar-item-left">
                <span>📄</span>
                <span>Articles</span>
              </span>
              <span className="sidebar-pill">{stats.totalArticles}</span>
            </button>

            <button
              type="button"
              className={`sidebar-item ${activeMenu === 'users' ? 'active' : ''}`}
              onClick={() => handleSwitchMenu('users')}
            >
              <span className="sidebar-item-left">
                <span>👥</span>
                <span>Users</span>
              </span>
              <span className="sidebar-pill">{stats.totalUsers}</span>
            </button>


            {/* <a href="#home" className="sidebar-item">
                <span className="sidebar-item-left">
                  <span>🌐</span>
                  <span>Back to Home</span>
                </span>
              </a> */}
            {/* <a href="#editor" className="sidebar-item">
              <span className="sidebar-item-left">
                <span>✎</span>
                <span>New Article</span>
              </span>
            </a> */}
          </nav>
        </div>

        <div className="sidebar-footer">
          <div className="admin-profile-box">
            <div className="admin-avatar">F</div>
            <div className="admin-profile-info">
              <span className="admin-profile-name">felix</span>
              <span className="admin-profile-role">
                {serverStatus === 'connected'
                  ? '● 192.168.0.112:3000 Connected'
                  : '○ 192.168.0.112:3000 Disconnected'}
              </span>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="admin-main">
        <header className="admin-topbar">
          <div>
            <h1 className="admin-page-title">
              {activeMenu === 'articles' ? 'Articles Dashboard' : 'Users Dashboard'}
            </h1>
            <p className="admin-page-subtitle">
              {activeMenu === 'articles'
                ? 'Control article visibility and monitor platform metrics.'
                : 'Manage user roles and account statuses.'}
            </p>
          </div>

          <div className="topbar-actions">
            {/* 새로고침 클릭 시 GET /admin/stats, /admin/articles, /admin/users 재호출 */}
            <button
              type="button"
              className="btn-outline"
              onClick={() => loadDashboard(statusFilter, searchQuery)}
              disabled={isLoading}
            >
              {isLoading ? 'Syncing...' : '↻ Refresh'}
            </button>
            {/* <a href="#editor" className="btn-primary" style={{ textDecoration: 'none' }}>
              + New Article
            </a> */}
          </div>
        </header>

        {/* KPI Summary Cards (Server /admin/stats) */}
        <section className="kpi-grid">
          <div className="kpi-card">
            <div className="kpi-top">
              <span className="kpi-label">Total Articles</span>
              <span className="kpi-icon">📄</span>
            </div>
            <div className="kpi-value">{stats.totalArticles}</div>
            <div className="kpi-trend up">
              ▲ +12.5% <span className="kpi-trend-desc">vs last week</span>
            </div>
          </div>

          <div className="kpi-card">
            <div className="kpi-top">
              <span className="kpi-label">Total Users</span>
              <span className="kpi-icon">👥</span>
            </div>
            <div className="kpi-value">{stats.totalUsers}</div>
            <div className="kpi-trend up">
              ▲ +4 <span className="kpi-trend-desc">new this month</span>
            </div>
          </div>

          <div className="kpi-card">
            <div className="kpi-top">
              <span className="kpi-label">Total Favorites</span>
              <span className="kpi-icon">♥</span>
            </div>
            <div className="kpi-value">{stats.totalFavorites}</div>
            <div className="kpi-trend up">
              ▲ +28.4% <span className="kpi-trend-desc">engagement rate</span>
            </div>
          </div>

          <div className="kpi-card">
            <div className="kpi-top">
              <span className="kpi-label">Hidden / Review</span>
              <span className="kpi-icon">⚠</span>
            </div>
            <div className="kpi-value">{stats.hiddenCount}</div>
            <div className="kpi-trend warn">
              ● Pending <span className="kpi-trend-desc">needs review</span>
            </div>
          </div>
        </section>

        {/* Data Table Panel */}
        <section className="panel-card">
          <div className="panel-toolbar">
            <div className="filter-tabs">
              {activeMenu === 'articles' ? (
                <>
                  <button
                    type="button"
                    className={`filter-tab ${statusFilter === 'all' ? 'active' : ''}`}
                    onClick={() => setStatusFilter('all')}
                  >
                    All ({stats.totalArticles})
                  </button>
                  <button
                    type="button"
                    className={`filter-tab ${statusFilter === 'published' ? 'active' : ''}`}
                    onClick={() => setStatusFilter('published')}
                  >
                    Published
                  </button>
                  <button
                    type="button"
                    className={`filter-tab ${statusFilter === 'hidden' ? 'active' : ''}`}
                    onClick={() => setStatusFilter('hidden')}
                  >
                    Hidden
                  </button>
                </>
              ) : (
                <>
                  <button
                    type="button"
                    className={`filter-tab ${statusFilter === 'all' ? 'active' : ''}`}
                    onClick={() => setStatusFilter('all')}
                  >
                    All ({stats.totalUsers})
                  </button>
                  <button
                    type="button"
                    className={`filter-tab ${statusFilter === 'active' ? 'active' : ''}`}
                    onClick={() => setStatusFilter('active')}
                  >
                    Active
                  </button>
                  <button
                    type="button"
                    className={`filter-tab ${statusFilter === 'suspended' ? 'active' : ''}`}
                    onClick={() => setStatusFilter('suspended')}
                  >
                    Suspended
                  </button>
                </>
              )}
            </div>

            <div className="search-controls">
              <div className="search-input-wrap">
                <span className="search-icon">🔍</span>
                <input
                  type="text"
                  className="admin-search-input"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={
                    activeMenu === 'articles'
                      ? 'Search title, author, tag...'
                      : 'Search username or email...'
                  }
                />
              </div>
            </div>
          </div>

          {selectedIds.length > 0 && (
            <div className="bulk-bar">
              <span>{selectedIds.length} item(s) selected.</span>
              <button
                type="button"
                className="btn-danger-sm"
                onClick={handleBulkDelete}
                disabled={isLoading}
              >
                Delete Selected
              </button>
            </div>
          )}

          <div className="table-responsive">
            {activeMenu === 'articles' ? (
              <table className="admin-table">
                <thead>
                  <tr>
                    <th style={{ width: 42 }}>
                      <input
                        type="checkbox"
                        className="custom-checkbox"
                        checked={
                          currentList.length > 0 &&
                          selectedIds.length === currentList.length
                        }
                        onChange={toggleSelectAll}
                      />
                    </th>
                    <th>Article</th>
                    <th>Author</th>
                    <th>Tags</th>
                    <th>Engagement</th>
                    <th>Status</th>
                    <th>Created</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredArticles.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="empty-state">
                        No articles found from the server.
                      </td>
                    </tr>
                  ) : (
                    filteredArticles.map((article) => {
                      const authorName =
                        typeof article.author === 'string'
                          ? article.author
                          : article.author?.username || 'unknown';
                      return (
                        <tr key={article.id}>
                          <td>
                            <input
                              type="checkbox"
                              className="custom-checkbox"
                              checked={selectedIds.includes(article.id)}
                              onChange={() => toggleSelectOne(article.id)}
                            />
                          </td>
                          <td>
                            <div className="cell-title-group">
                              <span
                                className="cell-main-title"
                                onClick={() => setSelectedItem(article)}
                              >
                                {article.title}
                              </span>
                              <span className="cell-sub-text">/{article.slug}</span>
                            </div>
                          </td>
                          <td>@{authorName}</td>
                          <td>
                            <div className="tag-mini-list">
                              {(article.tagList || []).map((t) => (
                                <span key={t} className="tag-mini">
                                  #{t}
                                </span>
                              ))}
                            </div>
                          </td>
                          <td>
                            <span className="cell-sub-text">
                              ♥ {article.favoritesCount ?? 0} · 💬 {article.commentsCount ?? 0}
                            </span>
                          </td>
                          <td>
                            <span className={`status-pill ${article.status}`}>
                              <span className="status-dot-sm" />
                              {article.status === 'published' ? 'Published' : 'Hidden'}
                            </span>
                          </td>
                          <td className="cell-sub-text">{article.createdAt}</td>
                          <td>
                            <div className="row-actions">
                              <button
                                type="button"
                                className="btn-icon-action"
                                disabled={isLoading}
                                onClick={() => toggleArticleStatus(article.id)}
                              >
                                {article.status === 'published' ? 'Hide' : 'Publish'}
                              </button>
                              <button
                                type="button"
                                className="btn-icon-action delete"
                                disabled={isLoading}
                                onClick={() => handleDeleteOne(article.id)}
                              >
                                Delete
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            ) : (
              <table className="admin-table">
                <thead>
                  <tr>
                    <th style={{ width: 42 }}>
                      <input
                        type="checkbox"
                        className="custom-checkbox"
                        checked={
                          currentList.length > 0 &&
                          selectedIds.length === currentList.length
                        }
                        onChange={toggleSelectAll}
                      />
                    </th>
                    <th>User</th>
                    <th>Role</th>
                    <th>Articles</th>
                    <th>Status</th>
                    <th>Joined</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredUsers.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="empty-state">
                        No users found from the server.
                      </td>
                    </tr>
                  ) : (
                    filteredUsers.map((user) => (
                      <tr key={user.id}>
                        <td>
                          <input
                            type="checkbox"
                            className="custom-checkbox"
                            checked={selectedIds.includes(user.id)}
                            onChange={() => toggleSelectOne(user.id)}
                          />
                        </td>
                        <td>
                          <div className="cell-title-group">
                            <span
                              className="cell-main-title"
                              onClick={() => setSelectedItem(user)}
                            >
                              {user.username}
                            </span>
                            <span className="cell-sub-text">{user.email}</span>
                          </div>
                        </td>
                        <td>
                          <span className="tag-mini">{user.role}</span>
                        </td>
                        <td>{user.articlesCount ?? 0}</td>
                        <td>
                          <span className={`status-pill ${user.status}`}>
                            <span className="status-dot-sm" />
                            {user.status === 'active' ? 'Active' : 'Suspended'}
                          </span>
                        </td>
                        <td className="cell-sub-text">{user.joinedAt}</td>
                        <td>
                          <div className="row-actions">
                            <button
                              type="button"
                              className="btn-icon-action"
                              disabled={isLoading}
                              onClick={() => toggleUserStatus(user.id)}
                            >
                              {user.status === 'active' ? 'Suspend' : 'Activate'}
                            </button>
                            <button
                              type="button"
                              className="btn-icon-action delete"
                              disabled={isLoading}
                              onClick={() => handleDeleteOne(user.id)}
                            >
                              Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            )}
          </div>
        </section>
      </main>

      {/* Right Slide Detail Drawer */}
      {selectedItem && (
        <div className="drawer-backdrop" onClick={() => setSelectedItem(null)}>
          <aside className="drawer-panel" onClick={(e) => e.stopPropagation()}>
            <div>
              <div className="drawer-header">
                <h2 className="drawer-title">
                  {activeMenu === 'articles' ? selectedItem.title : `@${selectedItem.username}`}
                </h2>
                <button
                  type="button"
                  className="btn-close-drawer"
                  onClick={() => setSelectedItem(null)}
                >
                  ×
                </button>
              </div>

              <div className="drawer-body">
                {activeMenu === 'articles' ? (
                  <>
                    <div className="detail-block">
                      <div className="detail-label">Author & Created Date</div>
                      <div className="detail-value">
                        @
                        {typeof selectedItem.author === 'string'
                          ? selectedItem.author
                          : selectedItem.author?.username || 'unknown'}{' '}
                        · {selectedItem.createdAt}
                      </div>
                    </div>
                    <div className="detail-block">
                      <div className="detail-label">Description</div>
                      <div className="detail-value">{selectedItem.description}</div>
                    </div>
                    <div className="detail-block">
                      <div className="detail-label">Tags</div>
                      <div className="tag-mini-list" style={{ marginTop: 4 }}>
                        {(selectedItem.tagList || []).map((t) => (
                          <span key={t} className="tag-mini">
                            #{t}
                          </span>
                        ))}
                      </div>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="detail-block">
                      <div className="detail-label">Email & Role</div>
                      <div className="detail-value">
                        {selectedItem.email} ({selectedItem.role})
                      </div>
                    </div>
                    <div className="detail-block">
                      <div className="detail-label">Bio</div>
                      <div className="detail-value">{selectedItem.bio}</div>
                    </div>
                    <div className="detail-block">
                      <div className="detail-label">Joined & Activity</div>
                      <div className="detail-value">
                        Joined {selectedItem.joinedAt} · {selectedItem.articlesCount ?? 0} articles
                      </div>
                    </div>
                  </>
                )}
              </div>
            </div>

            <div className="drawer-footer">
              <button
                type="button"
                className="btn-outline"
                disabled={isLoading}
                onClick={() =>
                  activeMenu === 'articles'
                    ? toggleArticleStatus(selectedItem.id)
                    : toggleUserStatus(selectedItem.id)
                }
              >
                Toggle Status
              </button>
              <button
                type="button"
                className="btn-danger-sm"
                style={{ padding: '10px 16px' }}
                disabled={isLoading}
                onClick={() => handleDeleteOne(selectedItem.id)}
              >
                Delete Permanently
              </button>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
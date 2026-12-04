


import { useEffect, useState } from 'react';
import axios from 'axios';
import Topbar from '../Topbar/TopBar';
import Article from './article';
import './First_page.css';
import moment from 'moment';

const API_BASE_URL = 'http://192.168.0.112:3000';
const PAGE_SIZE = 10;

const POPULAR_TAGS = [
  'ai',
  'api',
  'architecture',
  'backend',
  'beginners',
  'datascience',
  'frontend',
  'hooks',
  'javascript',
  'machinelearning',
  'nodejs',
  'programming',
  'python',
  'react',
  'webdev',
];

function First_page() {
  const [activeTab, setActiveTab] = useState('1'); // "1": Global Feed, "2": Your Feed
  const [activeList, setActiveList] = useState([]);
  const [selectedTag, setSelectedTag] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
   const [liked, setLiked] = useState(false);
  const [flag, setflag] = useState(false);
  const [Num, setNum] = useState(1);

  const token = localStorage.getItem('TOKEN_INFORMATION') || '';
  const totalPages = Math.max(1, Math.ceil(totalCount / PAGE_SIZE));

  const tabs = token
    ? [
        { id: '2', label: 'Your Feed' },
        { id: '1', label: 'Global Feed' },
      ]
    : [{ id: '1', label: 'Global Feed' }];

  const fetchArticles = async ({
    tab = activeTab,
    tag = selectedTag,
    page = currentPage,
  } = {}) => {
    setIsLoading(true);
    const offset = (page - 1) * PAGE_SIZE;
    const params = {
      limit: PAGE_SIZE,
      offset,
    };

    let endpoint = `${API_BASE_URL}/articles`;

    if (tab === '2' && token) {
      endpoint = `${API_BASE_URL}/articles/feed`;
    } else if (tag) {
      params.tag = tag;
    }

    try {
      const res = await axios.get(endpoint, {
        params,
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });

      setActiveList(res.data.articles || []);
      if (typeof res.data.articlesCount === 'number') {
        setTotalCount(res.data.articlesCount);
      } else {
        setTotalCount(res.data.articles?.length || 0);
      }
    } catch (err) {
      console.error('Failed to fetch articles:', err);
      setActiveList([]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchArticles({ tab: activeTab, tag: selectedTag, page: currentPage });
  }, [activeTab, selectedTag, currentPage]);

  useEffect(() => {
    axios
      .get(`${API_BASE_URL}/articles/tags`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      })
      .catch((err) => {
        console.error('Failed to fetch tags:', err);
      });
  }, [token]);

  const handleTabChange = (id) => {
    setSelectedTag('');
    setCurrentPage(1);
    setActiveTab(id);
  };

  const handleTagClick = (tag) => {
    setActiveTab('1');
    setCurrentPage(1);
    setSelectedTag((prev) => (prev === tag ? '' : tag));
  };

  const handlePageChange = (page) => {
    if (page < 1 || page > totalPages || page === currentPage) return;
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleNameChange = (name) => {
    localStorage.setItem('TEMP_NAME', name);
  };

  const pageNumbers = Array.from({ length: totalPages }, (_, idx) => idx + 1);

  const nameChange = (name1) =>{
    localStorage.setItem("TEMP_NAME", name1);
  }

  const changeinformation = (id) =>{

    localStorage.setItem("DETAIL", id);
  }


  const onClick = (id) => {
    // setLiked((prev) => !prev)
    setLiked((prev) => !prev)
    if(flag == false){

         axios.post(`http://192.168.0.112:3000/articles/${id}/favorite`, {}, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("TOKEN_INFORMATION")}`,
        },
      }).then((res) => {
      
        const res1 = axios.get("http://192.168.0.112:3000/articles", {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });

      setActiveList(res1.data.articles);


      }).catch((err) => {

      })
    }else{
  
        axios.delete(`http://192.168.0.112:3000/articles/${id}/favorite`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("TOKEN_INFORMATION")}`,
        },
      })
        .then((res) => {
           const res2 = axios.get("http://192.168.0.112:3000/articles", {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });

      setActiveList(res2.data.articles);
        })
        .catch((err) => {
          console.error(err);
        });
    }
    setflag(!flag);
    // if (liked == false) {
    //   baseCount += 1;
    //   axios.post(`http://192.168.0.112:3000/articles/${props.id}/favorite`, {}, {
    //     headers: {
    //       Authorization: `Bearer ${localStorage.getItem("TOKEN_INFORMATION")}`,
    //     },
    //   }).then((res) => {
    //     console.log(res);


    //   }).catch((err) => {

    //   })
    // } else {
    //   baseCount -= 1;
    //   axios.delete(`http://192.168.0.112:3000/articles/${props.id}/favorite`, {
    //     headers: {
    //       Authorization: `Bearer ${localStorage.getItem("TOKEN_INFORMATION")}`,
    //     },
    //   })
    //     .then((res) => {
    //       console.log(res);
    //     })
    //     .catch((err) => {
    //       console.error(err);
    //     });
    // }



  }

  return (
    <div className="conduit-page">
      <Topbar />

      {!token && (
        <section className="hero-banner">
          <div className="hero-inner">
            <h1 className="hero-title">Conduit</h1>
            <p className="hero-subtitle">
              A community feed built around the RealWorld project. Connected to a
              demo backend with session isolation enforced.
            </p>
          </div>
        </section>
      )}

      <main className="feed-layout">
        <div className="feed-main">
          <div className="feed-header-bar">
            <div className="feed-tabs" role="tablist">
              {tabs.map((tab) => {
                const isActive = activeTab === tab.id && !selectedTag;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => handleTabChange(tab.id)}
                    className={`feed-tab ${isActive ? 'is-active' : ''}`}
                  >
                    {tab.label}
                  </button>
                );
              })}

              {selectedTag && (
                <button
                  type="button"
                  onClick={() => setSelectedTag('')}
                  className="feed-tab is-active tag-tab"
                  title="Clear tag filter"
                >
                  <span>#{selectedTag}</span>
                  <span className="tag-tab-close">✕</span>
                </button>
              )}
            </div>

            {totalCount > 0 && (
              <span className="feed-meta-count">
                {totalCount} articles · Page {currentPage} of {totalPages}
              </span>
            )}
          </div>

          {isLoading ? (
            <div className="skeleton-list">
              {Array.from({ length: 4 }).map((_, idx) => (
                <div key={idx} className="skeleton-card">
                  <div className="skeleton-top">
                    <div className="skeleton-line skeleton-author" />
                    <div className="skeleton-pill" />
                  </div>
                  <div className="skeleton-line skeleton-title" />
                  <div className="skeleton-line skeleton-body" />
                </div>
              ))}
            </div>
          ) : activeList.length === 0 ? (
            <div className="empty-state">
              <p className="empty-state-text">No articles to display.</p>
              {selectedTag && (
                <button
                  type="button"
                  onClick={() => setSelectedTag('')}
                  className="empty-state-reset"
                >
                  Clear #{selectedTag} filter
                </button>
              )}
            </div>
          ) : (
            <div className="article-list">
              {activeList.map((item) => (
                <div key={item.slug} className="article-card-wrap">
         
                  {console.log("item===>>>", item)}
                  
                  <Article
                    favoritesCount={item.favoritesCount}
                    tagList = {item.tagList}
                    id={item.slug}
                    name={item.author.username}
                    createdAt={item.author.createdAt}
                    body={item.body}
                    title={item.title}
                    onClick={() => handleNameChange(item.author.username)}
                  />



                   {/* <article className="article-card" onClick={() =>{changeinformation(item.slug)}}>
                          <div className="article-header">
                            <div className="author-box">
                              <div className="author-avatar" aria-label="sarahchen">
                                <svg
                                  viewBox="0 0 24 24"
                                  width="20"
                                  height="20"
                                  fill="none"
                                  stroke="currentColor"
                                  strokeWidth="2"
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                >
                                  <circle cx="12" cy="12" r="9" />
                                  <path d="M9 10h.01" />
                                  <path d="M15 10h.01" />
                                  <path d="M8.5 14.5a4.5 4.5 0 0 0 7 0" />
                                </svg>
                              </div>
                              <div className="author-meta" onClick={() =>{nameChange(item.author.username)}}>
                                <a
                                  href="Information"
                                  className="author-name"
                                >
                                  {item.author.username}
                  
                                </a>
                                <span className="article-date">{moment(item.author.createdAt).format('MMMM D, YYYY')}</span>
                              </div>
                            </div>
                  
                            <button
                              type="button"
                              onClick={() => onClick(item.slug)}
                              className={`like-btn ${item.favoritesCount >= 1? "is-liked" : ""}`}
                            >
                              <span aria-hidden="true">♥</span>
                              <span>{item.favoritesCount}</span>
                             <span>{Num}</span> 
                  
                  
                            </button>
                          </div>
                  
                          <div className="article-body" >
                  
                            <h2 className="article-title" >
                              <a href="Detail" >
                                {item.title}
                              </a>
                            </h2>
                            <p className="article-desc">
                              {item.body.slice(0, 100)}
                            </p>
                          </div>
                          <div className="article-footer">
                            <a
                              href="#article-1"
                              onClick={(e) => e.preventDefault()}
                              className="read-more"
                            >
                              Read more...
                            </a>
                  
                            <ul className="tag-list">
                              {item.tagList.map((tag) => (
                                <li key={tag} className="tag-item">
                                  {tag}
                                </li>
                              ))}
                            </ul>
                          </div>
                        </article> */}
                </div>
              ))}
            </div>
          )}

          {totalCount > 0 && (
            <nav className="pagination-wrap" aria-label="Pagination">
              <div className="pagination-bar">
                <button
                  type="button"
                  onClick={() => handlePageChange(currentPage - 1)}
                  disabled={currentPage === 1}
                  className="pagination-nav-btn"
                >
                  Previous
                </button>

                {pageNumbers.map((page) => {
                  const isCurrent = currentPage === page;
                  return (
                    <button
                      key={page}
                      type="button"
                      onClick={() => handlePageChange(page)}
                      aria-current={isCurrent ? 'page' : undefined}
                      className={`pagination-num-btn ${
                        isCurrent ? 'is-active' : ''
                      }`}
                    >
                      {page}
                    </button>
                  );
                })}

                <button
                  type="button"
                  onClick={() => handlePageChange(currentPage + 1)}
                  disabled={currentPage === totalPages}
                  className="pagination-nav-btn"
                >
                  Next
                </button>
              </div>
            </nav>
          )}
        </div>

        <aside className="feed-sidebar" aria-label="Popular Tags">
          <div className="tags-panel">
            <div className="tags-panel-header">
              <h2 className="tags-panel-title">Popular Tags</h2>
              {selectedTag && (
                <button
                  type="button"
                  onClick={() => setSelectedTag('')}
                  className="tags-reset-btn"
                >
                  Reset
                </button>
              )}
            </div>

            <div className="tags-chip-list">
              {POPULAR_TAGS.map((tag) => {
                const isSelected = selectedTag === tag;
                return (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => handleTagClick(tag)}
                    className={`tag-chip ${isSelected ? 'is-selected' : ''}`}
                  >
                    {tag}
                  </button>
                );
              })}
            </div>
          </div>
        </aside>
      </main>
    </div>
  );
}

export default First_page;










































// import { useEffect, useState } from 'react'
// import Topbar from '../Topbar/TopBar'
// import Article from './article';
// import './First_page.css'
// import axios from 'axios';


// const POPULAR_TAGS = [
//   "ai",
//   "api",
//   "architecture",
//   "backend",
//   "beginners",
//   "datascience",
//   "frontend",
//   "hooks",
//   "javascript",
//   "machinelearning",
//   "nodejs",
//   "programming",
//   "python",
//   "react",
//   "webdev",
// ];


// function First_page() {

//   const [activeTab, setActiveTab] = useState("1");
//   const [activeList, setActiveList] = useState([]);
//   const tabs = [
//     { id: "2", label: "Youe Feed", href: "#your-feed" },
//     { id: "1", label: "Global Feed", href: "#your-feed" },
//   ];
//   const tabs1 = [
//     { id: "1", label: "Global Feed", href: "#your-feed" },
//   ];
//   const [selectedTag, setSelectedTag] = useState("");

//   const handleToggle = (tag) => {
//     setSelectedTag((prev) => (prev === tag ? "" : tag));
//   };
//   const map1 = [1, 1, 1, 1, 1, 1, 1, 1, 1]
//   useEffect(() => {




//     axios.get("http://192.168.0.112:3000/articles",
//       {
//         headers: {
//           Authorization: `Bearer ${localStorage.getItem("TOKEN_INFORMATION")}`,
//         },
//       }
//     ).then((res) => {
//       //console.log("res===>>>>>>",res);
//       setActiveList(res.data.articles)

//     }).catch((err) => {

//     })

//     axios.get("http://192.168.0.112:3000/articles/tags", {
//       headers: {
//         Authorization: `Bearer ${localStorage.getItem("TOKEN_INFORMATION")}`,
//       },
//     }
//     ).then((res) => {
//       //console.log("res===>>>>>>",res);

//     }).catch((err) => {

//     })

//   }, [])

//   const ChangeTab = (id) => {
//     if (id == 2) {
//       axios.get(`http://192.168.0.112:3000/articles/feed`,
//         {
//           headers: {
//             Authorization: `Bearer ${localStorage.getItem("TOKEN_INFORMATION")}`,
//           },
//         }
//       ).then((res) => {
//         //console.log("res1231231231===>>>>>>",res);
//         setActiveList(res.data.articles)

//       }).catch((err) => {

//       })
//     } else {
//       axios.get("http://192.168.0.112:3000/articles",
//         {
//           headers: {
//             Authorization: `Bearer ${localStorage.getItem("TOKEN_INFORMATION")}`,
//           },
//         }
//       ).then((res) => {
//         //console.log("res===>>>>>>",res);
//         setActiveList(res.data.articles)

//       }).catch((err) => {

//       })

//     }
//   }

//   const TagSearch = (tag) => {
//     axios.get(`http://192.168.0.112:3000/articles?tag=${tag}`,
//       {
//         headers: {
//           Authorization: `Bearer ${localStorage.getItem("TOKEN_INFORMATION")}`,
//         },
//       }
//     ).then((res) => {
//       //console.log("res===>>>>>>",res);
//       setActiveList(res.data.articles)

//     }).catch((err) => {

//     })
//     handleToggle(tag)
//   }


//   const nameChange =(name) =>{
//     localStorage.setItem("TEMP_NAME", name)
//   }




//   return (
//     <>
//       <Topbar />

//       <section className="Mark">
//         {localStorage.getItem("TOKEN_INFORMATION") == "" && <h1>Conduit</h1>}
//         {localStorage.getItem("TOKEN_INFORMATION") == "" && <pre>
//           This is the <a href='1'>Angular frontend</a>demo from the <a href='1'>Realworld</a> project.
//           <br />
//           This demo is connected to a demo backend that enforces session isolation.
//         </pre>}
//         <section className="next-steps">
//           <div className="docs">
//             {localStorage.getItem("TOKEN_INFORMATION") == "" && <div className="feed-tabs-container">
//               <div className="feed-tabs">
//                 {tabs1.map((tab) => {
//                   const isActive = activeTab === tab.id;

//                   return (
//                     <a
//                       key={tab.id}
//                       href={tab.href}
//                       onClick={(e) => {
//                         e.preventDefault();
//                         setActiveTab(tab.id);
//                       }}
//                       className={`feed-tab-link ${isActive ? "is-active" : ""}`}
//                     >
//                       {tab.label}
//                     </a>
//                   );
//                 })}
//               </div>
//             </div>}



//             {localStorage.getItem("TOKEN_INFORMATION") != "" && <div className="feed-tabs-container">
//               <div className="feed-tabs">
//                 {tabs.map((tab) => {
//                   const isActive = activeTab === tab.id;

//                   return (
//                     <a
//                       key={tab.id}
//                       href={tab.href}
//                       onClick={(e) => {
//                         e.preventDefault();
//                         ChangeTab(tab.id);
//                         setActiveTab(tab.id);
//                       }}
//                       className={`feed-tab-link ${isActive ? "is-active" : ""}`}
//                     >
//                       {tab.label}
//                     </a>
//                   );
//                 })}
//               </div>
//             </div>}
//             {activeList.map((item) => {
//               console.log("item1111===>>>", item);
//               return <Article favoritesCount={item.favoritesCount} id={item.slug} name={item.author.username} createdAt={item.author.createdAt} body={item.body} title={item.title} onClick={() =>{nameChange(item.author.username)}}/>
//             })}

//           </div>

//           <div className="social">
//             <aside className="popular-tags-box" aria-label="Popular Tags">
//               <h2 className="popular-tags-title">Popular Tags</h2>
//               <div className="popular-tags-list">
//                 {POPULAR_TAGS.map((tag) => {
//                   const isSelected = selectedTag === tag;
//                   return (
//                     <button
//                       key={tag}
//                       type="button"
//                       onClick={() => TagSearch(tag)}
//                       className={`popular-tag-btn ${isSelected ? "is-selected" : ""}`}
//                     >
//                       {tag}
//                     </button>
//                   );
//                 })}
//               </div>
//             </aside>
//           </div>
//         </section>
//       </section>

//     </>
//   )
// }

// export default First_page


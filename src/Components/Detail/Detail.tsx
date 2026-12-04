import React, { useEffect, useState } from 'react';
import axios from 'axios';
import moment from 'moment';
import './Detail.css';
import Topbar from '../Topbar/TopBar';

const API_BASE_URL = 'http://192.168.0.112:3000';
const DEFAULT_SLUG = 'introduction-to-machine-learning-for-developers';

const DEFAULT_ARTICLE = {
  slug: DEFAULT_SLUG,
  title: '',
  description: '',
  body: '',
  lead: '',
  sections: [],
  tagList: [],
  createdAt: '',
  favorited: false,
  favoritesCount: 0,
  author: {
    username: '',
    bio: '',
    image: '',
    following: false,
  },
};

export default function Detail({
  slug = localStorage.getItem("DETAIL_ID"),
  currentUser = 'felix',
}) {
  const [articleData, setArticleData] = useState(DEFAULT_ARTICLE);
  const [isFollowing, setIsFollowing] = useState(false);
  const [isFavorited, setIsFavorited] = useState(false);
  const [favoritesCount, setFavoritesCount] = useState(0);
  const [commentText, setCommentText] = useState('');
  const [comments, setComments] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
   const activeSlug = localStorage.getItem("DETAIL");



  useEffect(() => {
    console.log("localStorageDETAIL==>>",localStorage.getItem("DETAIL"));
     
    let isMounted = true;
   



    const fetchDetailSequentially = async () => {
      setIsLoading(true);
      setErrorMsg('');

      const token =
        localStorage.getItem('TOKEN_INFORMATION') ||
        localStorage.getItem('accessToken');
      const config = {
        headers: {
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
      };

      try {
        // 1. GET /articles/:slug (본문, 제목, 태그 등 조회)
        const articleRes = await axios.get(
          `${API_BASE_URL}/articles/${activeSlug}`,
          config
        );
        const rawArticle = articleRes.data?.article || articleRes.data || {};
        const authorName =
          typeof rawArticle.author === 'string'
            ? rawArticle.author
            : rawArticle.author?.username || 'sarahchen';

        if (!isMounted) return;

        setArticleData({
          ...DEFAULT_ARTICLE,
          ...rawArticle,
          slug: rawArticle.slug || activeSlug,
          author: {
            username: authorName,
            bio: rawArticle.author?.bio || '',
            image: rawArticle.author?.image || '',
            following: Boolean(rawArticle.author?.following),
          },
        });
        setIsFavorited(Boolean(rawArticle.favorited));
        setFavoritesCount(Number(rawArticle.favoritesCount ?? 0));

        // 2. GET /profiles/:username (작성자 프로필 및 팔로우 상태 조회)
        if (authorName) {
          const profileRes = await axios.get(
            `${API_BASE_URL}/profiles/${authorName}`,
            config
          );
          const rawProfile = profileRes.data?.profile || profileRes.data || {};

          if (!isMounted) return;

          setIsFollowing(Boolean(rawProfile.following));
          setArticleData((prev) => ({
            ...prev,
            author: {
              ...prev.author,
              username: rawProfile.username || authorName,
              bio: rawProfile.bio ?? prev.author.bio,
              image: rawProfile.image ?? prev.author.image,
              following: Boolean(rawProfile.following),
            },
          }));
        }

        // 3. 댓글 목록 조회
        const commentsRes = await axios.get(
          `${API_BASE_URL}/articles/${activeSlug}/comments`,
          config
        );
        const rawComments =
          commentsRes.data?.comments ||
          (Array.isArray(commentsRes.data) ? commentsRes.data : []);

        if (!isMounted) return;

        setComments(rawComments);
      } catch (err) {
        if (!isMounted) return;
        console.error('Detail fetch error:', err);
        setErrorMsg(err.response?.data?.message || 'No');
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    fetchDetailSequentially();

    return () => {
      isMounted = false;
    };
  }, [slug]);

  const handleToggleFavorite = () => {
    const nextFavorited = !isFavorited;
    console.log('next===>>', nextFavorited);

    setIsFavorited(nextFavorited);
    setFavoritesCount((prevCount) =>
      nextFavorited ? prevCount + 1 : Math.max(0, prevCount - 1)
    );
  };

  const handleAddComment = (e) => {
    e.preventDefault();
    const trimmed = commentText.trim();
    if (!trimmed) return;

    const newComment = {
      id: Date.now(),
      author: { username: currentUser },
      createdAt: new Date().toISOString(),
      body: trimmed,
    };

    setComments((prev) => [newComment, ...prev]);
    setCommentText('');
  };

  const handleDeleteComment = (id) => {
    setComments((prev) => prev.filter((c) => c.id !== id));
  };

  const authorUsername = articleData.author?.username || '';
  const formattedDate = articleData.createdAt
    ? moment(articleData.createdAt).format('MMMM D, YYYY')
    : '';

  const renderMetaControls = () => (
    <div className="article-meta">
      <div className="meta-author-group">
        <span className="meta-avatar">☺</span>
        <div className="meta-text">
          <a href="#author" className="meta-author-name">
            {authorUsername}
          </a>
          <span className="meta-date">{formattedDate}</span>
        </div>
      </div>

      <button
        type="button"
        className={`btn-follow ${isFollowing ? 'active' : ''}`}
        onClick={() => setIsFollowing((prev) => !prev)}
      >
        {isFollowing ? `✓ Following ${authorUsername}` : `+ Follow ${authorUsername}`}
      </button>

      <button
        type="button"
        className={`btn-favorite ${isFavorited ? 'active' : ''}`}
        onClick={handleToggleFavorite}
      >
        <span>♥</span>
        <span>{isFavorited ? 'Favorited' : 'Favorite Article'}</span>
        <span>({favoritesCount})</span>
      </button>
    </div>
  );

    const save_comment = () =>{


         axios.post(`${API_BASE_URL}/articles/${activeSlug}/comments`,

          {
            comment: { body: commentText},
          },
          {
            headers: {
              Authorization: `Bearer ${localStorage.getItem("TOKEN_INFORMATION")}`,
          },

        }
      ).then((res) =>{
        
      }).catch((err) =>{
        
      });



  }

  return (
    <div className="article-page">
      <Topbar />

      <div className="article-banner">
        <div className="article-banner-inner">
          <h1 className="article-title">
            {isLoading ? 'Loading...' : articleData.title}
          </h1>
          {renderMetaControls()}
        </div>
      </div>

      <main className="article-container">
        {errorMsg && (
          <div style={{ color: '#f87171', marginTop: '20px', textAlign: 'center' }}>
            {errorMsg}
          </div>
        )}

        <article className="article-content-card">
          <div className="article-body">
            {articleData.lead && <p>{articleData.lead}</p>}
            {articleData.body && <p>{articleData.body}</p>}
            {(articleData.sections || []).map((sec) => (
              <section key={sec.heading}>
                <h2>{sec.heading}</h2>
                <p>{sec.text}</p>
              </section>
            ))}
          </div>

          <div className="article-tags">
            {(articleData.tagList || []).map((tag) => (
              <span key={tag} className="article-tag-pill">
                {tag}
              </span>
            ))}
          </div>
        </article>

        <div className="article-bottom-meta">{renderMetaControls()}</div>

        <section className="comments-section">
          <form className="comment-form-card" onSubmit={handleAddComment}>
            <textarea
              className="comment-textarea"
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              placeholder="Write a comment..."
            />
            <div className="comment-form-footer">
              <span className="comment-author-mini">
                <span className="comment-mini-avatar">☺</span>
                <span>{currentUser}</span>
              </span>
              <button type="submit" className="btn-post-comment" onClick={save_comment}>
                Post Comment
              </button>
            </div>
          </form>

          {comments.map((comment) => {
            const commentAuthor =
              typeof comment.author === 'string'
                ? comment.author
                : comment.author?.username || 'anonymous';
            const commentDate = comment.createdAt
              ? moment(comment.createdAt).format('MMMM D, YYYY')
              : '';

            return (
              <div key={comment.id} className="comment-card">
                <div className="comment-card-body">{comment.body}</div>
                <div className="comment-card-footer">
                  <div className="comment-meta-left">
                    <span className="comment-mini-avatar">☺</span>
                    <a href="#comment-author" className="comment-author">
                      {commentAuthor}
                    </a>
                    <span>{commentDate}</span>
                  </div>
                  <button
                    type="button"
                    className="btn-delete-comment"
                    onClick={() => handleDeleteComment(comment.id)}
                  >
                    Delete
                  </button>
                </div>
              </div>
            );
          })}
        </section>
      </main>
    </div>
  );
}